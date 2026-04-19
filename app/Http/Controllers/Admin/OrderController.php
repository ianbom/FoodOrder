<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CancelPaymentRequest;
use App\Http\Requests\Admin\UpdateOrderPaymentRequest;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Models\Order;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;

class OrderController extends Controller
{
    public function index(): Response
    {
        $query = Order::query()
            ->with('table:id,table_number')
            ->withCount('items')
            ->latest('ordered_at');

        $search = request()->string('search')->toString();
        if (filled($search)) {
            $query->where(function ($builder) use ($search): void {
                $builder->where('order_code', 'like', "%{$search}%")
                    ->orWhereHas('table', fn ($tableQuery) => $tableQuery->where('table_number', 'like', "%{$search}%"));
            });
        }

        $paymentStatus = request()->string('payment_status')->toString();
        if (filled($paymentStatus)) {
            $query->where('payment_status', $paymentStatus);
        }

        $status = request()->string('status')->toString();
        if (filled($status)) {
            $query->where('status', $status);
        }

        $paymentMethod = request()->string('payment_method')->toString();
        if (filled($paymentMethod)) {
            $query->where('payment_method', $paymentMethod);
        }

        $from = request()->string('from')->toString();
        if (filled($from)) {
            $query->whereDate('ordered_at', '>=', $from);
        }

        $to = request()->string('to')->toString();
        if (filled($to)) {
            $query->whereDate('ordered_at', '<=', $to);
        }

        return Inertia::render('admin/orders/index', [
            'orders' => $query->paginate(15)->withQueryString(),
            'filters' => [
                'search' => $search,
                'payment_status' => $paymentStatus,
                'status' => $status,
                'payment_method' => $paymentMethod,
                'from' => $from,
                'to' => $to,
            ],
        ]);
    }

    public function show(Order $order): Response
    {
        $order->load(['table', 'items.product']);

        return Inertia::render('admin/orders/show', [
            'order' => $order,
        ]);
    }

    public function updateStatus(UpdateOrderStatusRequest $request, Order $order)
    {
        if ($request->user()?->hasRole('kitchen') && in_array($request->validated('status'), ['pending', 'cancelled'], true)) {
            throw new HttpException(403, 'Role dapur tidak dapat mengatur status ini.');
        }

        $nextStatus = $request->validated('status');

        $order->update([
            'status' => $nextStatus,
            'completed_at' => $nextStatus === 'completed' ? now() : $order->completed_at,
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Status pesanan diperbarui.']);

        return back();
    }

    public function updatePayment(UpdateOrderPaymentRequest $request, Order $order)
    {
        if ($request->user()?->hasRole('kitchen')) {
            throw new HttpException(403, 'Role dapur tidak dapat mengubah pembayaran.');
        }

        $previousPaymentStatus = $order->payment_status;
        $paymentStatus = $request->validated('payment_status');

        $order->update([
            'payment_status' => $paymentStatus,
            'paid_at' => $paymentStatus === 'paid' ? now() : $order->paid_at,
            'status' => $paymentStatus === 'paid' && $order->status === 'pending'
                ? 'confirmed'
                : $order->status,
        ]);

        if ($previousPaymentStatus !== 'paid' && $paymentStatus === 'paid') {
            \App\Events\OrderPaid::dispatch($order->fresh(['table', 'items.product']));
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Status pembayaran diperbarui.']);

        return back();
    }

    public function destroy(CancelPaymentRequest $request, Order $order)
    {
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
