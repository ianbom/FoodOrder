<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\StoreOrderRequest;
use App\Models\DiningTable;
use App\Models\Order;
use App\Models\Product;
use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function store(StoreOrderRequest $request, MidtransService $midtransService): JsonResponse
    {
        $table = DiningTable::query()->findOrFail(session('table.id'));
        $validated = $request->validated();
        $items = collect($validated['items']);

        $productIds = $items->pluck('product_id')->unique()->values();

        $products = Product::query()
            ->whereIn('id', $productIds->all())
            ->get()
            ->keyBy('id');

        if ($products->count() !== $productIds->count()) {
            throw ValidationException::withMessages([
                'items' => 'Salah satu produk tidak ditemukan.',
            ]);
        }

        $unavailable = $products->filter(fn (Product $product) => ! $product->is_available);
        if ($unavailable->isNotEmpty()) {
            throw ValidationException::withMessages([
                'items' => sprintf(
                    'Produk tidak tersedia: %s.',
                    $unavailable->pluck('name')->join(', '),
                ),
            ]);
        }

        $lineItems = $items->map(function (array $item) use ($products): array {
            /** @var Product $product */
            $product = $products->get($item['product_id']);
            $quantity = (int) $item['quantity'];
            $unitPrice = (float) $product->price;

            return [
                'product_id' => $product->id,
                'name' => $product->name,
                'quantity' => $quantity,
                'unit_price' => $unitPrice,
                'subtotal' => $unitPrice * $quantity,
                'notes' => $item['notes'] ?? null,
            ];
        });

        $subtotal = (float) $lineItems->sum('subtotal');
        $tax = round($subtotal * 0.11, 2);
        $total = round($subtotal + $tax, 2);
        $customerPhone = $this->normalizePhone($validated['customer_phone'] ?? null);
        $paymentMethod = $validated['payment_method'];
        $midtrans = null;

        if ($customerPhone !== null && strlen($customerPhone) < 9) {
            throw ValidationException::withMessages([
                'customer_phone' => 'Nomor WhatsApp tidak valid.',
            ]);
        }

        $order = DB::transaction(function () use (
            $table,
            $validated,
            $paymentMethod,
            $customerPhone,
            $subtotal,
            $tax,
            $total,
            $lineItems,
            $midtransService,
            &$midtrans,
        ): Order {
            $order = Order::query()->create([
                'table_id' => $table->id,
                'order_code' => $this->generateOrderCode($table),
                'customer_email' => $validated['customer_email'] ?? null,
                'customer_phone' => $customerPhone,
                'status' => 'pending',
                'payment_method' => $paymentMethod,
                'payment_status' => 'unpaid',
                'subtotal' => $subtotal,
                'tax' => $tax,
                'total_amount' => $total,
                'notes' => $validated['notes'] ?? null,
                'ordered_at' => now(),
            ]);

            $order->items()->createMany(
                $lineItems->map(fn (array $item) => [
                    'product_id' => $item['product_id'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'subtotal' => $item['subtotal'],
                    'notes' => $item['notes'],
                ])->all(),
            );

            if ($paymentMethod === 'midtrans') {
                $midtrans = $midtransService->createTransaction(
                    orderCode: $order->order_code,
                    grossAmount: $order->total_amount,
                    items: $lineItems,
                    customerEmail: $order->customer_email,
                    customerPhone: $order->customer_phone,
                );

                $order->update([
                    'midtrans_order_id' => $midtrans['order_id'],
                    'midtrans_token' => $midtrans['snap_token'],
                    'snap_url' => $midtrans['snap_url'],
                ]);
            }

            return $order->load('items.product');
        });

        return response()->json([
            'order_code' => $order->order_code,
            'payment_method' => $order->payment_method,
            'snap_token' => $midtrans['snap_token'] ?? null,
            'snap_url' => $midtrans['snap_url'] ?? null,
            'redirect' => route('customer.order.confirmation', ['code' => $order->order_code], false),
        ]);
    }

    public function confirmation(): Response
    {
        $orderCode = request()->string('code')->toString();

        $order = Order::query()
            ->with(['table', 'items.product'])
            ->where('order_code', $orderCode)
            ->firstOrFail();

        return Inertia::render('customer/order/confirmation', [
            'order' => $order,
        ]);
    }

    protected function normalizePhone(?string $phone): ?string
    {
        if (blank($phone)) {
            return null;
        }

        $digits = preg_replace('/\D+/', '', $phone);
        if ($digits === null || $digits === '') {
            return null;
        }

        if (str_starts_with($digits, '0')) {
            return '62'.substr($digits, 1);
        }

        if (str_starts_with($digits, '8')) {
            return '62'.$digits;
        }

        return $digits;
    }

    protected function generateOrderCode(DiningTable $table): string
    {
        $prefix = 'ORD-'.strtoupper($table->table_number).'-';
        $latestCode = Order::query()
            ->where('order_code', 'like', $prefix.'%')
            ->latest('id')
            ->value('order_code');

        $nextSequence = $latestCode === null
            ? 1
            : ((int) substr($latestCode, -3)) + 1;

        return $prefix.str_pad((string) $nextSequence, 3, '0', STR_PAD_LEFT);
    }
}
