<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\HttpKernel\Exception\HttpException;

class ReportController extends Controller
{
    public function index(Request $request): Response
    {
        $this->ensureAdminOrCashier($request);

        [$from, $to] = $this->resolveDateRange($request);
        $paymentMethod = $request->string('payment_method')->toString();

        $ordersQuery = Order::query()
            ->with('table:id,table_number')
            ->whereBetween('ordered_at', [$from->startOfDay(), $to->endOfDay()]);

        if (filled($paymentMethod)) {
            $ordersQuery->where('payment_method', $paymentMethod);
        }

        $paidOrdersQuery = (clone $ordersQuery)->where('payment_status', 'paid');

        $revenue = (float) $paidOrdersQuery->sum('total_amount');
        $totalOrders = (clone $ordersQuery)->count();
        $avgOrderValue = $totalOrders > 0 ? round($revenue / $totalOrders, 2) : 0;
        $popularPaymentMethod = (clone $ordersQuery)
            ->select('payment_method', DB::raw('COUNT(*) as total'))
            ->groupBy('payment_method')
            ->orderByDesc('total')
            ->value('payment_method');

        $dailyRevenue = (clone $paidOrdersQuery)
            ->selectRaw('DATE(paid_at) as date, SUM(total_amount) as amount')
            ->groupByRaw('DATE(paid_at)')
            ->orderByRaw('DATE(paid_at)')
            ->get();

        $topProducts = OrderItem::query()
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->join('products', 'products.id', '=', 'order_items.product_id')
            ->join('categories', 'categories.id', '=', 'products.category_id')
            ->whereBetween('orders.ordered_at', [$from->startOfDay(), $to->endOfDay()])
            ->when(filled($paymentMethod), fn ($query) => $query->where('orders.payment_method', $paymentMethod))
            ->selectRaw('products.id, products.name, categories.name as category_name, SUM(order_items.quantity) as total_qty, SUM(order_items.subtotal) as total_revenue')
            ->groupBy('products.id', 'products.name', 'categories.name')
            ->orderByDesc('total_qty')
            ->limit(10)
            ->get();

        return Inertia::render('admin/reports/index', [
            'summary' => [
                'revenue' => $revenue,
                'total_orders' => $totalOrders,
                'avg_order_value' => $avgOrderValue,
                'popular_payment_method' => $popularPaymentMethod,
            ],
            'dailyRevenue' => $dailyRevenue,
            'topProducts' => $topProducts,
            'orders' => $ordersQuery->latest('ordered_at')->paginate(20)->withQueryString(),
            'filters' => [
                'from' => $from->toDateString(),
                'to' => $to->toDateString(),
                'payment_method' => $paymentMethod,
            ],
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $this->ensureAdminOrCashier($request);

        [$from, $to] = $this->resolveDateRange($request);
        $paymentMethod = $request->string('payment_method')->toString();

        $orders = Order::query()
            ->with('table:id,table_number')
            ->whereBetween('ordered_at', [$from->startOfDay(), $to->endOfDay()])
            ->when(filled($paymentMethod), fn ($query) => $query->where('payment_method', $paymentMethod))
            ->latest('ordered_at')
            ->get();

        return response()->streamDownload(function () use ($orders): void {
            $output = fopen('php://output', 'wb');
            fputcsv($output, [
                'order_code',
                'table_number',
                'payment_method',
                'payment_status',
                'status',
                'total_amount',
                'ordered_at',
                'paid_at',
            ]);

            foreach ($orders as $order) {
                fputcsv($output, [
                    $order->order_code,
                    $order->table?->table_number,
                    $order->payment_method,
                    $order->payment_status,
                    $order->status,
                    (float) $order->total_amount,
                    optional($order->ordered_at)->toDateTimeString(),
                    optional($order->paid_at)->toDateTimeString(),
                ]);
            }

            fclose($output);
        }, 'orders-report.csv', [
            'Content-Type' => 'text/csv',
        ]);
    }

    protected function resolveDateRange(Request $request): array
    {
        $from = $request->date('from') ?? Carbon::today();
        $to = $request->date('to') ?? Carbon::today();

        if ($from->greaterThan($to)) {
            [$from, $to] = [$to, $from];
        }

        return [$from, $to];
    }

    protected function ensureAdminOrCashier(Request $request): void
    {
        if (! $request->user()?->hasRole('admin', 'cashier')) {
            throw new HttpException(403, 'Anda tidak memiliki akses laporan.');
        }
    }
}
