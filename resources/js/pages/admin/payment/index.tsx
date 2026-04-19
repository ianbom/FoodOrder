import { Form, Head, Link, router } from '@inertiajs/react';
import { useEffect } from 'react';
import { formatCurrency } from '@/lib/format';
import { cancel, confirm, index as paymentIndex } from '@/routes/admin/payment';

type OrderCard = {
    id: number;
    order_code: string;
    payment_method: 'cashier' | 'midtrans';
    payment_status: string;
    status: string;
    total_amount: number | string;
    ordered_at: string;
    snap_url: string | null;
    table: {
        table_number: string;
    } | null;
    items_count: number;
};

type SelectedOrder = OrderCard & {
    subtotal: number | string;
    tax: number | string;
    customer_email: string | null;
    customer_phone: string | null;
    items: Array<{
        id: number;
        quantity: number;
        subtotal: number | string;
        notes: string | null;
        product: {
            name: string;
            price: number | string;
        } | null;
    }>;
};

type Props = {
    tab: 'cashier' | 'midtrans' | 'all';
    orders: OrderCard[];
    selectedOrder: SelectedOrder | null;
    stats: {
        today_orders: number;
        today_revenue: number;
    };
};

export default function AdminPaymentIndex({ tab, orders, selectedOrder, stats }: Props) {
    useEffect(() => {
        const interval = window.setInterval(() => {
            router.reload({ only: ['orders', 'selectedOrder', 'stats'] });
        }, 30000);

        return () => {
            window.clearInterval(interval);
        };
    }, []);

    return (
        <>
            <Head title="Pembayaran" />

            <div className="space-y-6 p-4 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="font-heading text-3xl text-[#2C1A0E]">Dashboard Pembayaran</h1>
                        <p className="text-sm text-[#7B4A22]">
                            Hari ini: {stats.today_orders} pesanan · {formatCurrency(stats.today_revenue)} terkumpul
                        </p>
                    </div>
                    <button
                        className="rounded-md border border-[#E8CFA0] px-3 py-2 text-sm text-[#7B4A22]"
                        onClick={() => router.reload({ only: ['orders', 'selectedOrder', 'stats'] })}
                    >
                        Refresh
                    </button>
                </div>

                <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
                    <section className="space-y-3 rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                        <div className="grid grid-cols-3 gap-2 rounded-lg bg-[#FAF4EC] p-1 text-xs">
                            <TabButton current={tab} tab="cashier" label="Kasir" />
                            <TabButton current={tab} tab="midtrans" label="Midtrans" />
                            <TabButton current={tab} tab="all" label="Semua" />
                        </div>

                        <div className="max-h-[580px] space-y-2 overflow-y-auto pr-1">
                            {orders.map((order) => (
                                <Link
                                    key={order.id}
                                    href={paymentIndex({
                                        query: { tab, order_id: order.id },
                                    })}
                                    className={`block rounded-lg border p-3 ${
                                        selectedOrder?.id === order.id
                                            ? 'border-[#B8864E] bg-[#FAF4EC]'
                                            : 'border-[#E8CFA0]'
                                    }`}
                                >
                                    <p className="font-semibold text-[#2C1A0E]">#{order.order_code}</p>
                                    <p className="text-sm text-[#7B4A22]">
                                        Meja {order.table?.table_number ?? '-'} · {order.items_count} item
                                    </p>
                                    <p className="text-sm font-medium text-[#2C1A0E]">
                                        {formatCurrency(order.total_amount)}
                                    </p>
                                    <p className="text-xs text-[#7B4A22]">
                                        {order.payment_method} · {new Date(order.ordered_at).toLocaleString('id-ID')}
                                    </p>
                                </Link>
                            ))}
                        </div>
                    </section>

                    <section className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                        {!selectedOrder ? (
                            <p className="text-sm text-[#7B4A22]">Pilih order pada antrian untuk melihat detail.</p>
                        ) : (
                            <div className="space-y-4">
                                <div>
                                    <h2 className="text-xl font-semibold text-[#2C1A0E]">
                                        #{selectedOrder.order_code}
                                    </h2>
                                    <p className="text-sm text-[#7B4A22]">
                                        Meja {selectedOrder.table?.table_number ?? '-'} ·{' '}
                                        {selectedOrder.items_count} item
                                    </p>
                                </div>

                                <div className="overflow-x-auto rounded-lg border border-[#F4E8D0]">
                                    <table className="min-w-full text-sm">
                                        <thead className="bg-[#FAF4EC] text-left text-[#7B4A22]">
                                            <tr>
                                                <th className="px-3 py-2">Item</th>
                                                <th className="px-3 py-2">Qty</th>
                                                <th className="px-3 py-2">Subtotal</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedOrder.items.map((item) => (
                                                <tr key={item.id} className="border-t border-[#F4E8D0]">
                                                    <td className="px-3 py-2 text-[#2C1A0E]">
                                                        {item.product?.name ?? '-'}
                                                    </td>
                                                    <td className="px-3 py-2 text-[#7B4A22]">
                                                        {item.quantity}
                                                    </td>
                                                    <td className="px-3 py-2 text-[#7B4A22]">
                                                        {formatCurrency(item.subtotal)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="rounded-lg bg-[#FAF4EC] p-3 text-sm">
                                    <p className="text-[#7B4A22]">
                                        Subtotal: {formatCurrency(selectedOrder.subtotal)}
                                    </p>
                                    <p className="text-[#7B4A22]">PPN: {formatCurrency(selectedOrder.tax)}</p>
                                    <p className="font-semibold text-[#2C1A0E]">
                                        Total: {formatCurrency(selectedOrder.total_amount)}
                                    </p>
                                    <p className="mt-2 text-[#7B4A22]">
                                        Kontak: {selectedOrder.customer_email ?? '-'} /{' '}
                                        {selectedOrder.customer_phone ?? '-'}
                                    </p>
                                </div>

                                {selectedOrder.payment_method === 'midtrans' && selectedOrder.snap_url && (
                                    <a
                                        href={selectedOrder.snap_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex rounded-md border border-[#E8CFA0] px-3 py-2 text-sm text-[#7B4A22]"
                                    >
                                        Buka Link Midtrans
                                    </a>
                                )}

                                {selectedOrder.payment_method === 'cashier' &&
                                    selectedOrder.payment_status === 'unpaid' && (
                                        <Form {...confirm.form({ order: selectedOrder.id })}>
                                            <button className="w-full rounded-md bg-green-600 px-3 py-2 text-sm text-white">
                                                Konfirmasi Pembayaran Tunai
                                            </button>
                                        </Form>
                                    )}

                                {selectedOrder.payment_status !== 'paid' && (
                                    <Form {...cancel.form({ order: selectedOrder.id })} className="space-y-2">
                                        <textarea
                                            name="reason"
                                            rows={2}
                                            placeholder="Alasan pembatalan (opsional)"
                                            className="w-full rounded-md border border-[#E8CFA0] px-3 py-2 text-sm"
                                        />
                                        <button className="w-full rounded-md border border-red-600 px-3 py-2 text-sm text-red-700">
                                            Batalkan Pesanan
                                        </button>
                                    </Form>
                                )}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}

function TabButton({
    current,
    tab,
    label,
}: {
    current: 'cashier' | 'midtrans' | 'all';
    tab: 'cashier' | 'midtrans' | 'all';
    label: string;
}) {
    return (
        <Link
            href={paymentIndex({ query: { tab } })}
            className={`rounded-md px-3 py-1.5 text-center ${
                current === tab ? 'bg-[#2C1A0E] text-white' : 'text-[#7B4A22]'
            }`}
        >
            {label}
        </Link>
    );
}

AdminPaymentIndex.layout = {
    breadcrumbs: [
        {
            title: 'Pembayaran',
            href: paymentIndex(),
        },
    ],
};

