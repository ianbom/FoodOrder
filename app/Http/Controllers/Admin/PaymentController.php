<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Events\OrderPaid;
use App\Http\Requests\Admin\CancelPaymentRequest;
use App\Models\Order;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;

class PaymentController extends Controller
{
    public function index(): Response
    {
        $tab = request()->string('tab')->toString();
        if (blank($tab)) {
            $tab = 'cashier';
        }

        $queueQuery = Order::query()
            ->with('table:id,table_number')
            ->withCount('items')
            ->whereNotIn('status', ['completed', 'cancelled'])
            ->orderBy('ordered_at');

        match ($tab) {
            'midtrans' => $queueQuery
                ->where('payment_method', 'midtrans')
                ->where('payment_status', 'unpaid'),
            'all' => $queueQuery,
            default => $queueQuery
                ->where('payment_method', 'cashier')
                ->where('payment_status', 'unpaid'),
        };

        $orders = $queueQuery->get([
            'id',
            'table_id',
            'order_code',
            'payment_method',
            'payment_status',
            'status',
            'total_amount',
            'ordered_at',
            'snap_url',
        ]);

        $selectedOrderId = request()->integer('order_id');
        $selectedOrder = $selectedOrderId > 0
            ? Order::query()
                ->with(['table', 'items.product'])
                ->find($selectedOrderId)
            : null;

        return Inertia::render('admin/payment/index', [
            'tab' => $tab,
            'orders' => $orders,
            'selectedOrder' => $selectedOrder,
            'stats' => [
                'today_orders' => Order::query()->whereDate('ordered_at', Carbon::today())->count(),
                'today_revenue' => (float) Order::query()
                    ->whereDate('paid_at', Carbon::today())
                    ->where('payment_status', 'paid')
                    ->sum('total_amount'),
            ],
        ]);
    }

    public function confirm(Order $order)
    {
        if (! request()->user()?->hasRole('admin', 'cashier')) {
            throw new HttpException(403, 'Anda tidak dapat mengonfirmasi pembayaran.');
        }

        if ($order->payment_method !== 'cashier') {
            throw new HttpException(403, 'Hanya pembayaran kasir yang dapat dikonfirmasi manual.');
        }

        if ($order->payment_status === 'paid') {
            throw new HttpException(422, 'Order sudah dibayar.');
        }

        if ($order->status === 'cancelled') {
            throw new HttpException(422, 'Order sudah dibatalkan.');
        }

        $order->update([
            'payment_status' => 'paid',
            'paid_at' => now(),
            'status' => $order->status === 'pending' ? 'confirmed' : $order->status,
        ]);

        OrderPaid::dispatch($order->fresh(['table', 'items.product']));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pembayaran dikonfirmasi.']);

        return back();
    }

    public function cancel(CancelPaymentRequest $request, Order $order)
    {
        if (! request()->user()?->hasRole('admin', 'cashier')) {
            throw new HttpException(403, 'Anda tidak dapat membatalkan pesanan.');
        }

        if ($order->payment_status === 'paid') {
            throw new HttpException(422, 'Order sudah lunas, tidak dapat dibatalkan.');
        }

        $order->update([
            'status' => 'cancelled',
            'cancellation_reason' => $request->validated('reason'),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pesanan dibatalkan.']);

        return back();
    }
}
