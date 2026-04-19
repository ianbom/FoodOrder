<?php

namespace App\Services;

use App\Models\Order;
use Illuminate\Support\Facades\Http;

class WhatsAppService
{
    public function sendOrderPaidMessage(Order $order): void
    {
        $endpoint = (string) config('services.whatsapp.endpoint');
        $token = (string) config('services.whatsapp.token');

        if ($endpoint === '' || $token === '') {
            return;
        }

        Http::acceptJson()
            ->asJson()
            ->withHeaders([
                'Authorization' => $token,
            ])
            ->timeout(10)
            ->connectTimeout(5)
            ->post($endpoint, [
                'target' => $order->customer_phone,
                'message' => sprintf(
                    'Halo! Pesanan Anda di Meja %s dengan kode #%s telah berhasil dibayar. Total: Rp %s. Pesanan sedang dipersiapkan. Terima kasih!',
                    $order->table?->table_number ?? '-',
                    $order->order_code,
                    number_format((float) $order->total_amount, 0, ',', '.'),
                ),
            ])->throw();
    }
}
