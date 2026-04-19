import { Head, Link } from '@inertiajs/react';
import { formatCurrency } from '@/lib/format';
import { show as showOrder } from '@/routes/admin/orders';

type Table = {
    id: number;
    table_number: string;
    status: 'available' | 'occupied' | 'reserved';
    capacity: number;
};

type RecentOrder = {
    id: number;
    order_code: string;
    total_amount: number | string;
    status: string;
    payment_status: string;
    ordered_at: string;
    table: {
        table_number: string;
    } | null;
};

type Activity = {
    id: number;
    order_code: string;
    table_number: string | null;
    message: string;
    at: string;
};

type Props = {
    metrics: {
        orders_today: number;
        waiting_payment: number;
        revenue_today: number;
        active_tables: number;
    };
    recentOrders: RecentOrder[];
    tables: Table[];
    activities: Activity[];
};

const statusColors: Record<Table['status'], string> = {
    available: 'bg-green-100 text-green-700',
    occupied: 'bg-yellow-100 text-yellow-700',
    reserved: 'bg-zinc-100 text-zinc-700',
};

export default function AdminDashboard({
    metrics,
    recentOrders,
    tables,
    activities,
}: Props) {
    return (
        <>
            <Head title="Admin Dashboard" />

            <div className="space-y-6 p-4 md:p-6">
                <div>
                    <h1 className="font-heading text-3xl text-[#2C1A0E]">Dashboard Admin</h1>
                    <p className="text-sm text-[#7B4A22]">
                        Ringkasan operasional dan pembayaran hari ini.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <MetricCard
                        title="Pesanan Hari Ini"
                        value={metrics.orders_today.toString()}
                        accent="text-[#B8864E]"
                    />
                    <MetricCard
                        title="Menunggu Pembayaran"
                        value={metrics.waiting_payment.toString()}
                        accent="text-yellow-600"
                    />
                    <MetricCard
                        title="Pendapatan Hari Ini"
                        value={formatCurrency(metrics.revenue_today)}
                        accent="text-green-600"
                    />
                    <MetricCard
                        title="Meja Aktif"
                        value={metrics.active_tables.toString()}
                        accent="text-blue-600"
                    />
                </div>

                <div className="grid gap-4 xl:grid-cols-3">
                    <section className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] xl:col-span-2">
                        <header className="border-b border-[#E8CFA0] px-4 py-3">
                            <h2 className="font-semibold text-[#2C1A0E]">Pesanan Terbaru</h2>
                        </header>
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm">
                                <thead className="bg-[#FAF4EC] text-left text-[#7B4A22]">
                                    <tr>
                                        <th className="px-4 py-2">Kode</th>
                                        <th className="px-4 py-2">Meja</th>
                                        <th className="px-4 py-2">Total</th>
                                        <th className="px-4 py-2">Status</th>
                                        <th className="px-4 py-2">Pembayaran</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentOrders.map((order) => (
                                        <tr key={order.id} className="border-t border-[#F4E8D0]">
                                            <td className="px-4 py-2 font-medium text-[#2C1A0E]">
                                                <Link
                                                    href={showOrder({ order: order.id }).url}
                                                    className="underline"
                                                >
                                                    #{order.order_code}
                                                </Link>
                                            </td>
                                            <td className="px-4 py-2 text-[#7B4A22]">
                                                {order.table?.table_number ?? '-'}
                                            </td>
                                            <td className="px-4 py-2 text-[#7B4A22]">
                                                {formatCurrency(order.total_amount)}
                                            </td>
                                            <td className="px-4 py-2 text-[#7B4A22]">
                                                {order.status}
                                            </td>
                                            <td className="px-4 py-2 text-[#7B4A22]">
                                                {order.payment_status}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9]">
                        <header className="border-b border-[#E8CFA0] px-4 py-3">
                            <h2 className="font-semibold text-[#2C1A0E]">Aktivitas Terkini</h2>
                        </header>
                        <div className="space-y-3 p-4">
                            {activities.map((activity) => (
                                <div key={activity.id} className="rounded-lg bg-[#FAF4EC] p-3">
                                    <p className="text-sm font-medium text-[#2C1A0E]">
                                        #{activity.order_code} • Meja {activity.table_number ?? '-'}
                                    </p>
                                    <p className="text-xs text-[#7B4A22]">{activity.message}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                <section className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9]">
                    <header className="border-b border-[#E8CFA0] px-4 py-3">
                        <h2 className="font-semibold text-[#2C1A0E]">Order Aktif per Meja</h2>
                    </header>
                    <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
                        {tables.map((table) => (
                            <div
                                key={table.id}
                                className={`rounded-lg border border-[#E8CFA0] p-3 ${statusColors[table.status]}`}
                            >
                                <p className="text-sm font-semibold">Meja {table.table_number}</p>
                                <p className="text-xs capitalize">{table.status}</p>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </>
    );
}

function MetricCard({
    title,
    value,
    accent,
}: {
    title: string;
    value: string;
    accent: string;
}) {
    return (
        <div className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4 shadow-sm">
            <p className="text-sm text-[#7B4A22]">{title}</p>
            <p className={`mt-1 text-2xl font-semibold ${accent}`}>{value}</p>
        </div>
    );
}

AdminDashboard.layout = {
    breadcrumbs: [
        {
            title: 'Admin Dashboard',
            href: '/admin/dashboard',
        },
    ],
};
