<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DiningTable;
use App\Models\Order;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $today = Carbon::today();

        $ordersToday = Order::query()
            ->whereDate('ordered_at', $today)
            ->count();

        $waitingPayment = Order::query()
            ->where('payment_status', 'unpaid')
            ->whereNotIn('status', ['cancelled', 'completed'])
            ->count();

        $revenueToday = (float) Order::query()
            ->whereDate('paid_at', $today)
            ->where('payment_status', 'paid')
            ->sum('total_amount');

        $activeTables = DiningTable::query()
            ->where('status', 'occupied')
            ->count();

        $recentOrders = Order::query()
            ->with('table:id,table_number')
            ->latest('ordered_at')
            ->limit(10)
            ->get([
                'id',
                'table_id',
                'order_code',
                'total_amount',
                'status',
                'payment_status',
                'ordered_at',
            ]);

        $tables = DiningTable::query()
            ->orderBy('table_number')
            ->get(['id', 'table_number', 'status', 'capacity']);

        $activities = $recentOrders
            ->take(12)
            ->map(fn (Order $order) => [
                'id' => $order->id,
                'order_code' => $order->order_code,
                'table_number' => $order->table?->table_number,
                'message' => $order->payment_status === 'paid'
                    ? 'Pembayaran dikonfirmasi'
                    : "Status order: {$order->status}",
                'at' => $order->ordered_at,
            ])
            ->values();

        return Inertia::render('admin/dashboard/index', [
            'metrics' => [
                'orders_today' => $ordersToday,
                'waiting_payment' => $waitingPayment,
                'revenue_today' => $revenueToday,
                'active_tables' => $activeTables,
            ],
            'recentOrders' => $recentOrders,
            'tables' => $tables,
            'activities' => $activities,
        ]);
    }
}
