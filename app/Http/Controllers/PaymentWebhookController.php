<?php

namespace App\Http\Controllers;

use App\Events\OrderPaid;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\HttpException;

class PaymentWebhookController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $serverKey = (string) config('services.midtrans.server_key');
        if ($serverKey === '') {
            throw new HttpException(500, 'Midtrans server key belum dikonfigurasi.');
        }

        $payload = $request->all();
        $orderId = (string) data_get($payload, 'order_id', '');
        $statusCode = (string) data_get($payload, 'status_code', '');
        $grossAmount = (string) data_get($payload, 'gross_amount', '');
        $signature = (string) data_get($payload, 'signature_key', '');

        $expectedSignature = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);
        if (! hash_equals($expectedSignature, $signature)) {
            throw new HttpException(403, 'Signature Midtrans tidak valid.');
        }

        $order = Order::query()
            ->where('midtrans_order_id', $orderId)
            ->orWhere('order_code', $orderId)
            ->firstOrFail();

        $transactionStatus = (string) data_get($payload, 'transaction_status', '');
        $newPaymentStatus = $this->mapPaymentStatus($transactionStatus);
        $shouldDispatchPaidEvent = false;

        DB::transaction(function () use ($order, $newPaymentStatus, &$shouldDispatchPaidEvent): void {
            $previousStatus = $order->payment_status;

            $order->update([
                'payment_status' => $newPaymentStatus,
                'status' => $newPaymentStatus === 'paid' ? 'confirmed' : $order->status,
                'paid_at' => $newPaymentStatus === 'paid' ? now() : $order->paid_at,
            ]);

            $shouldDispatchPaidEvent = $previousStatus !== 'paid' && $newPaymentStatus === 'paid';
        });

        if ($shouldDispatchPaidEvent) {
            OrderPaid::dispatch($order->fresh(['table', 'items.product']));
        }

        return response(['message' => 'Webhook diterima.'], 200);
    }

    protected function mapPaymentStatus(string $transactionStatus): string
    {
        return match ($transactionStatus) {
            'capture', 'settlement' => 'paid',
            'pending' => 'unpaid',
            'deny', 'cancel', 'expire', 'failure' => 'failed',
            'refund', 'partial_refund' => 'refunded',
            default => 'unpaid',
        };
    }
}
