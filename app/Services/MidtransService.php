<?php

namespace App\Services;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class MidtransService
{
    public function createTransaction(
        string $orderCode,
        float|string $grossAmount,
        Collection $items,
        ?string $customerEmail = null,
        ?string $customerPhone = null,
    ): array {
        $serverKey = (string) config('services.midtrans.server_key');
        if ($serverKey === '') {
            throw new RuntimeException('Midtrans server key belum dikonfigurasi.');
        }

        $response = $this->request($serverKey)->post('/snap/v1/transactions', [
            'transaction_details' => [
                'order_id' => $orderCode,
                'gross_amount' => (int) round((float) $grossAmount),
            ],
            'item_details' => $items->map(fn (array $item) => [
                'id' => $item['product_id'],
                'name' => $item['name'],
                'price' => (int) round((float) $item['unit_price']),
                'quantity' => $item['quantity'],
            ])->values()->all(),
            'customer_details' => array_filter([
                'email' => $customerEmail,
                'phone' => $customerPhone,
            ]),
        ])->throw()->json();

        return [
            'order_id' => (string) data_get($response, 'order_id', $orderCode),
            'snap_token' => (string) data_get($response, 'token'),
            'snap_url' => (string) data_get($response, 'redirect_url'),
        ];
    }

    protected function request(string $serverKey): PendingRequest
    {
        $isProduction = (bool) config('services.midtrans.is_production', false);
        $baseUrl = $isProduction
            ? 'https://app.midtrans.com'
            : 'https://app.sandbox.midtrans.com';

        return Http::baseUrl($baseUrl)
            ->acceptJson()
            ->asJson()
            ->withBasicAuth($serverKey, '')
            ->timeout(15)
            ->connectTimeout(10);
    }
}
