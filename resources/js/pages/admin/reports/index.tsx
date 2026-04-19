import { Form, Head, Link } from '@inertiajs/react';
import { formatCurrency } from '@/lib/format';
import reports from '@/routes/admin/reports';

type PaginatorLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type Paginator<T> = {
    data: T[];
    links: PaginatorLink[];
};

type Props = {
    summary: {
        revenue: number;
        total_orders: number;
        avg_order_value: number;
        popular_payment_method: string | null;
    };
    dailyRevenue: Array<{
        date: string;
        amount: number | string;
    }>;
    topProducts: Array<{
        id: number;
        name: string;
        category_name: string;
        total_qty: number;
        total_revenue: number | string;
    }>;
    orders: Paginator<{
        id: number;
        order_code: string;
        payment_method: string;
        payment_status: string;
        status: string;
        total_amount: number | string;
        ordered_at: string;
        table: {
            table_number: string;
        } | null;
    }>;
    filters: {
        from: string;
        to: string;
        payment_method: string;
    };
};

export default function AdminReportsIndex({
    summary,
    dailyRevenue,
    topProducts,
    orders,
    filters,
}: Props) {
    return (
        <>
            <Head title="Laporan" />

            <div className="space-y-6 p-4 md:p-6">
                <div>
                    <h1 className="font-heading text-3xl text-[#2C1A0E]">Laporan</h1>
                    <p className="text-sm text-[#7B4A22]">Rekap performa penjualan berdasarkan periode.</p>
                </div>

                <section className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                    <Form {...reports.index.form()} className="grid gap-3 md:grid-cols-4">
                        <input
                            type="date"
                            name="from"
                            defaultValue={filters.from}
                            className="h-9 rounded-md border border-[#E8CFA0] px-3 text-sm"
                        />
                        <input
                            type="date"
                            name="to"
                            defaultValue={filters.to}
                            className="h-9 rounded-md border border-[#E8CFA0] px-3 text-sm"
                        />
                        <select
                            name="payment_method"
                            defaultValue={filters.payment_method}
                            className="h-9 rounded-md border border-[#E8CFA0] px-3 text-sm"
                        >
                            <option value="">Semua metode</option>
                            <option value="cashier">Kasir</option>
                            <option value="midtrans">Midtrans</option>
                        </select>
                        <div className="flex gap-2">
                            <button className="rounded-md border border-[#E8CFA0] px-3 text-sm">
                                Filter
                            </button>
                            <Link
                                href={reports.export({
                                    query: {
                                        from: filters.from,
                                        to: filters.to,
                                        payment_method: filters.payment_method,
                                    },
                                })}
                                className="rounded-md bg-[#2C1A0E] px-3 py-2 text-sm text-white"
                            >
                                Export CSV
                            </Link>
                        </div>
                    </Form>
                </section>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Metric title="Total Pendapatan" value={formatCurrency(summary.revenue)} />
                    <Metric title="Total Pesanan" value={summary.total_orders.toString()} />
                    <Metric title="Rata-rata Order" value={formatCurrency(summary.avg_order_value)} />
                    <Metric
                        title="Metode Terpopuler"
                        value={summary.popular_payment_method ?? '-'}
                        className="capitalize"
                    />
                </div>

                <section className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                    <h2 className="mb-3 font-semibold text-[#2C1A0E]">Pendapatan Harian</h2>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-[#FAF4EC] text-left text-[#7B4A22]">
                                <tr>
                                    <th className="px-3 py-2">Tanggal</th>
                                    <th className="px-3 py-2">Pendapatan</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dailyRevenue.map((row) => (
                                    <tr key={row.date} className="border-t border-[#F4E8D0]">
                                        <td className="px-3 py-2 text-[#2C1A0E]">
                                            {new Date(row.date).toLocaleDateString('id-ID')}
                                        </td>
                                        <td className="px-3 py-2 text-[#7B4A22]">
                                            {formatCurrency(row.amount)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                    <h2 className="mb-3 font-semibold text-[#2C1A0E]">Produk Terlaris</h2>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-[#FAF4EC] text-left text-[#7B4A22]">
                                <tr>
                                    <th className="px-3 py-2">Produk</th>
                                    <th className="px-3 py-2">Kategori</th>
                                    <th className="px-3 py-2">Qty</th>
                                    <th className="px-3 py-2">Revenue</th>
                                </tr>
                            </thead>
                            <tbody>
                                {topProducts.map((product) => (
                                    <tr key={product.id} className="border-t border-[#F4E8D0]">
                                        <td className="px-3 py-2 text-[#2C1A0E]">{product.name}</td>
                                        <td className="px-3 py-2 text-[#7B4A22]">
                                            {product.category_name}
                                        </td>
                                        <td className="px-3 py-2 text-[#7B4A22]">{product.total_qty}</td>
                                        <td className="px-3 py-2 text-[#7B4A22]">
                                            {formatCurrency(product.total_revenue)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="overflow-hidden rounded-xl border border-[#E8CFA0] bg-[#FFFDF9]">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-[#FAF4EC] text-left text-[#7B4A22]">
                                <tr>
                                    <th className="px-3 py-2">Kode</th>
                                    <th className="px-3 py-2">Meja</th>
                                    <th className="px-3 py-2">Metode</th>
                                    <th className="px-3 py-2">Pembayaran</th>
                                    <th className="px-3 py-2">Status</th>
                                    <th className="px-3 py-2">Total</th>
                                    <th className="px-3 py-2">Waktu</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.data.map((order) => (
                                    <tr key={order.id} className="border-t border-[#F4E8D0]">
                                        <td className="px-3 py-2 text-[#2C1A0E]">#{order.order_code}</td>
                                        <td className="px-3 py-2 text-[#7B4A22]">
                                            {order.table?.table_number ?? '-'}
                                        </td>
                                        <td className="px-3 py-2 capitalize text-[#7B4A22]">
                                            {order.payment_method}
                                        </td>
                                        <td className="px-3 py-2 capitalize text-[#7B4A22]">
                                            {order.payment_status}
                                        </td>
                                        <td className="px-3 py-2 capitalize text-[#7B4A22]">
                                            {order.status}
                                        </td>
                                        <td className="px-3 py-2 text-[#7B4A22]">
                                            {formatCurrency(order.total_amount)}
                                        </td>
                                        <td className="px-3 py-2 text-[#7B4A22]">
                                            {new Date(order.ordered_at).toLocaleString('id-ID')}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </>
    );
}

function Metric({
    title,
    value,
    className = '',
}: {
    title: string;
    value: string;
    className?: string;
}) {
    return (
        <div className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
            <p className="text-sm text-[#7B4A22]">{title}</p>
            <p className={`text-xl font-semibold text-[#2C1A0E] ${className}`}>{value}</p>
        </div>
    );
}

AdminReportsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Laporan',
            href: reports.index(),
        },
    ],
};

