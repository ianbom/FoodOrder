import { Form, Head, Link } from '@inertiajs/react';
import { formatCurrency } from '@/lib/format';
import { index as ordersIndex, show as showOrder } from '@/routes/admin/orders';

type PaginatorLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type Paginator<T> = {
    data: T[];
    links: PaginatorLink[];
};

type OrderRow = {
    id: number;
    order_code: string;
    items_count: number;
    total_amount: number | string;
    payment_method: 'midtrans' | 'cashier';
    payment_status: string;
    status: string;
    ordered_at: string;
    table: {
        table_number: string;
    } | null;
};

type Props = {
    orders: Paginator<OrderRow>;
    filters: {
        search: string;
        payment_status: string;
        status: string;
        payment_method: string;
        from: string;
        to: string;
    };
};

export default function AdminOrdersIndex({ orders, filters }: Props) {
    return (
        <>
            <Head title="Pesanan" />

            <div className="space-y-6 p-4 md:p-6">
                <div>
                    <h1 className="font-heading text-3xl text-[#2C1A0E]">Manajemen Pesanan</h1>
                    <p className="text-sm text-[#7B4A22]">Daftar order dengan filter operasional.</p>
                </div>

                <section className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                    <Form {...ordersIndex.form()} className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
                        <input
                            name="search"
                            defaultValue={filters.search}
                            placeholder="Cari kode order / meja"
                            className="h-9 rounded-md border border-[#E8CFA0] px-3 text-sm"
                        />
                        <select
                            name="payment_status"
                            defaultValue={filters.payment_status}
                            className="h-9 rounded-md border border-[#E8CFA0] px-3 text-sm"
                        >
                            <option value="">Semua status bayar</option>
                            <option value="unpaid">Belum bayar</option>
                            <option value="paid">Lunas</option>
                            <option value="failed">Gagal</option>
                            <option value="refunded">Refunded</option>
                        </select>
                        <select
                            name="status"
                            defaultValue={filters.status}
                            className="h-9 rounded-md border border-[#E8CFA0] px-3 text-sm"
                        >
                            <option value="">Semua status order</option>
                            {['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'].map(
                                (status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ),
                            )}
                        </select>
                        <select
                            name="payment_method"
                            defaultValue={filters.payment_method}
                            className="h-9 rounded-md border border-[#E8CFA0] px-3 text-sm"
                        >
                            <option value="">Semua metode</option>
                            <option value="cashier">Kasir</option>
                            <option value="midtrans">Midtrans</option>
                        </select>
                        <input
                            type="date"
                            name="from"
                            defaultValue={filters.from}
                            className="h-9 rounded-md border border-[#E8CFA0] px-3 text-sm"
                        />
                        <div className="flex gap-2">
                            <input
                                type="date"
                                name="to"
                                defaultValue={filters.to}
                                className="h-9 w-full rounded-md border border-[#E8CFA0] px-3 text-sm"
                            />
                            <button className="rounded-md bg-[#2C1A0E] px-4 text-sm text-white">
                                Filter
                            </button>
                        </div>
                    </Form>
                </section>

                <section className="overflow-hidden rounded-xl border border-[#E8CFA0] bg-[#FFFDF9]">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-[#FAF4EC] text-left text-[#7B4A22]">
                                <tr>
                                    <th className="px-4 py-2">Kode</th>
                                    <th className="px-4 py-2">Meja</th>
                                    <th className="px-4 py-2">Items</th>
                                    <th className="px-4 py-2">Total</th>
                                    <th className="px-4 py-2">Metode</th>
                                    <th className="px-4 py-2">Bayar</th>
                                    <th className="px-4 py-2">Status</th>
                                    <th className="px-4 py-2">Waktu</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.data.map((order) => (
                                    <tr key={order.id} className="border-t border-[#F4E8D0]">
                                        <td className="px-4 py-2 font-medium text-[#2C1A0E]">
                                            <Link
                                                href={showOrder({ order: order.id })}
                                                className="underline"
                                            >
                                                #{order.order_code}
                                            </Link>
                                        </td>
                                        <td className="px-4 py-2 text-[#7B4A22]">
                                            {order.table?.table_number ?? '-'}
                                        </td>
                                        <td className="px-4 py-2 text-[#7B4A22]">{order.items_count}</td>
                                        <td className="px-4 py-2 text-[#7B4A22]">
                                            {formatCurrency(order.total_amount)}
                                        </td>
                                        <td className="px-4 py-2 capitalize text-[#7B4A22]">
                                            {order.payment_method}
                                        </td>
                                        <td className="px-4 py-2 capitalize text-[#7B4A22]">
                                            {order.payment_status}
                                        </td>
                                        <td className="px-4 py-2 capitalize text-[#7B4A22]">
                                            {order.status}
                                        </td>
                                        <td className="px-4 py-2 text-[#7B4A22]">
                                            {new Date(order.ordered_at).toLocaleString('id-ID')}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-wrap gap-2 border-t border-[#F4E8D0] p-3">
                        {orders.links.map((link) => (
                            <Link
                                key={link.label}
                                href={link.url ?? '#'}
                                preserveScroll
                                className={`rounded-md px-3 py-1 text-sm ${
                                    link.active
                                        ? 'bg-[#2C1A0E] text-white'
                                        : 'border border-[#E8CFA0] text-[#7B4A22]'
                                } ${!link.url ? 'pointer-events-none opacity-40' : ''}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                </section>
            </div>
        </>
    );
}

AdminOrdersIndex.layout = {
    breadcrumbs: [
        {
            title: 'Pesanan',
            href: ordersIndex(),
        },
    ],
};

