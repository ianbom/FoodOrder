<?php

use App\Events\OrderPaid;
use App\Models\Category;
use App\Models\DiningTable;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;

uses(RefreshDatabase::class);

test('customer can enter table and is redirected to menu', function () {
    $table = DiningTable::query()->create([
        'table_number' => 'A1',
        'capacity' => 4,
        'status' => 'available',
    ]);

    $response = $this->post(route('customer.table-entry.store'), [
        'table_number' => 'a1',
    ]);

    $response->assertRedirect(route('customer.menu'));
    $response->assertSessionHas('table.id', $table->id);
    $response->assertSessionHas('table.number', 'A1');
});

test('menu route redirects to home when table session is missing', function () {
    $response = $this->get(route('customer.menu'));

    $response->assertRedirect(route('home'));
});

test('cashier order is saved with normalized phone number and totals', function () {
    $table = DiningTable::query()->create([
        'table_number' => 'A1',
        'capacity' => 4,
        'status' => 'available',
    ]);
    $category = Category::query()->create([
        'name' => 'Makanan',
        'slug' => 'makanan',
        'sort_order' => 1,
        'is_active' => true,
    ]);
    $product = Product::query()->create([
        'category_id' => $category->id,
        'name' => 'Nasi Goreng',
        'description' => null,
        'price' => 30000,
        'is_available' => true,
    ]);

    $response = $this
        ->withSession([
            'table.id' => $table->id,
            'table.number' => $table->table_number,
        ])
        ->postJson(route('customer.order.store'), [
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => 2,
                ],
            ],
            'customer_phone' => '0812-3456-789',
            'payment_method' => 'cashier',
        ]);

    $response->assertSuccessful();

    $order = Order::query()->firstOrFail();

    expect($order->payment_method)->toBe('cashier')
        ->and($order->customer_phone)->toBe('628123456789')
        ->and((float) $order->subtotal)->toBe(60000.0)
        ->and((float) $order->tax)->toBe(6600.0)
        ->and((float) $order->total_amount)->toBe(66600.0);
});

test('midtrans webhook updates order status to paid and dispatches event', function () {
    config()->set('services.midtrans.server_key', 'midtrans-secret');
    Event::fake([OrderPaid::class]);

    $table = DiningTable::query()->create([
        'table_number' => 'A1',
        'capacity' => 4,
        'status' => 'available',
    ]);
    $order = Order::query()->create([
        'table_id' => $table->id,
        'order_code' => 'ORD-A1-001',
        'status' => 'pending',
        'payment_method' => 'midtrans',
        'payment_status' => 'unpaid',
        'subtotal' => 10000,
        'tax' => 1100,
        'total_amount' => 11100,
        'midtrans_order_id' => 'ORD-A1-001',
        'ordered_at' => now(),
    ]);

    $payload = [
        'order_id' => 'ORD-A1-001',
        'status_code' => '200',
        'gross_amount' => '11100.00',
        'transaction_status' => 'settlement',
    ];
    $payload['signature_key'] = hash(
        'sha512',
        $payload['order_id'].$payload['status_code'].$payload['gross_amount'].'midtrans-secret',
    );

    $this->postJson(route('payment.webhook'), $payload)->assertSuccessful();

    $order->refresh();

    expect($order->payment_status)->toBe('paid')
        ->and($order->status)->toBe('confirmed')
        ->and($order->paid_at)->not->toBeNull();

    Event::assertDispatched(OrderPaid::class);
});
