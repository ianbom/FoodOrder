import { Form, Head } from '@inertiajs/react';
import { formatCurrency } from '@/lib/format';
import { destroy, updatePayment, updateStatus } from '@/routes/admin/orders';

type OrderItem = {
    id: number;
    quantity: number;
    price: number | string;
    subtotal: number | string;
    notes: string | null;
    product: {
        name: string;
    } | null;
};

type Order = {
    id: number;
    order_code: string;
    customer_email: string | null;
    customer_phone: string | null;
    status: string;
    payment_status: string;
    payment_method: string;
    subtotal: number | string;
    tax: number | string;
    total_amount: number | string;
    notes: string | null;
    cancellation_reason: string | null;
    ordered_at: string;
    paid_at: string | null;
    table: {
        table_number: string;
    } | null;
    items: OrderItem[];
};

type Props = {
    order: Order;
};

export default function AdminOrderShow({ order }: Props) {
    return (
        <>
            <Head title={`Order ${order.order_code}`} />

            <div className="space-y-6 p-4 md:p-6">
                <div>
                    <h1 className="font-heading text-3xl text-[#2C1A0E]">Detail Pesanan</h1>
                    <p className="text-sm text-[#7B4A22]">#{order.order_code}</p>
                </div>

                <section className="grid gap-4 xl:grid-cols-3">
                    <div className="space-y-4 rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4 xl:col-span-2">
                        <div className="grid gap-3 md:grid-cols-2">
                            <Info title="Kode Order" value={`#${order.order_code}`} />
                            <Info title="Meja" value={order.table?.table_number ?? '-'} />
                            <Info
                                title="Waktu Pesan"
                                value={new Date(order.ordered_at).toLocaleString('id-ID')}
                            />
                            <Info title="Metode Bayar" value={order.payment_method} />
                            <Info title="Status Order" value={order.status} />
                            <Info title="Status Bayar" value={order.payment_status} />
                            <Info title="Email" value={order.customer_email ?? '-'} />
                            <Info title="No. WA" value={order.customer_phone ?? '-'} />
                        </div>

                        <div className="overflow-x-auto rounded-lg border border-[#F4E8D0]">
                            <table className="min-w-full text-sm">
                                <thead className="bg-[#FAF4EC] text-left text-[#7B4A22]">
                                    <tr>
                                        <th className="px-3 py-2">Produk</th>
                                        <th className="px-3 py-2">Qty</th>
                                        <th className="px-3 py-2">Harga</th>
                                        <th className="px-3 py-2">Subtotal</th>
                                        <th className="px-3 py-2">Catatan</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {order.items.map((item) => (
                                        <tr key={item.id} className="border-t border-[#F4E8D0]">
                                            <td className="px-3 py-2 text-[#2C1A0E]">
                                                {item.product?.name ?? '-'}
                                            </td>
                                            <td className="px-3 py-2 text-[#7B4A22]">{item.quantity}</td>
                                            <td className="px-3 py-2 text-[#7B4A22]">
                                                {formatCurrency(item.price)}
                                            </td>
                                            <td className="px-3 py-2 text-[#7B4A22]">
                                                {formatCurrency(item.subtotal)}
                                            </td>
                                            <td className="px-3 py-2 text-[#7B4A22]">
                                                {item.notes ?? '-'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {order.notes && (
                            <div className="rounded-lg bg-[#FAF4EC] p-3 text-sm text-[#7B4A22]">
                                Catatan order: {order.notes}
                            </div>
                        )}

                        {order.cancellation_reason && (
                            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                Alasan pembatalan: {order.cancellation_reason}
                            </div>
                        )}
                    </div>

                    <div className="space-y-4 rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                        <h2 className="font-semibold text-[#2C1A0E]">Panel Aksi</h2>

                        <div className="space-y-1 rounded-lg bg-[#FAF4EC] p-3 text-sm">
                            <p className="text-[#7B4A22]">
                                Subtotal: <span className="font-medium">{formatCurrency(order.subtotal)}</span>
                            </p>
                            <p className="text-[#7B4A22]">
                                Pajak: <span className="font-medium">{formatCurrency(order.tax)}</span>
                            </p>
                            <p className="text-[#2C1A0E]">
                                Total: <span className="font-semibold">{formatCurrency(order.total_amount)}</span>
                            </p>
                        </div>

                        <Form {...updateStatus.form({ order: order.id })} className="space-y-2">
                            <label className="text-xs font-medium text-[#7B4A22]">Update status order</label>
                            <select
                                name="status"
                                defaultValue={order.status}
                                className="h-9 w-full rounded-md border border-[#E8CFA0] px-3 text-sm"
                            >
                                {['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'].map(
                                    (status) => (
                                        <option key={status} value={status}>
                                            {status}
                                        </option>
                                    ),
                                )}
                            </select>
                            <button className="w-full rounded-md bg-blue-600 px-3 py-2 text-sm text-white">
                                Simpan Status
                            </button>
                        </Form>

                        <Form {...updatePayment.form({ order: order.id })} className="space-y-2">
                            <label className="text-xs font-medium text-[#7B4A22]">
                                Update status pembayaran
                            </label>
                            <select
                                name="payment_status"
                                defaultValue={order.payment_status}
                                className="h-9 w-full rounded-md border border-[#E8CFA0] px-3 text-sm"
                            >
                                {['unpaid', 'paid', 'failed', 'refunded'].map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>
                            <button className="w-full rounded-md bg-green-600 px-3 py-2 text-sm text-white">
                                Simpan Pembayaran
                            </button>
                        </Form>

                        <Form {...destroy.form({ order: order.id })} className="space-y-2">
                            <label className="text-xs font-medium text-[#7B4A22]">Batalkan pesanan</label>
                            <textarea
                                name="reason"
                                rows={3}
                                placeholder="Alasan pembatalan (opsional)"
                                className="w-full rounded-md border border-[#E8CFA0] px-3 py-2 text-sm"
                            />
                            <button className="w-full rounded-md border border-red-600 px-3 py-2 text-sm text-red-700">
                                Batalkan Pesanan
                            </button>
                        </Form>
                    </div>
                </section>
            </div>
        </>
    );
}

function Info({ title, value }: { title: string; value: string }) {
    return (
        <div>
            <p className="text-xs text-[#7B4A22]">{title}</p>
            <p className="text-sm font-medium text-[#2C1A0E]">{value}</p>
        </div>
    );
}

AdminOrderShow.layout = {
    breadcrumbs: [
        {
            title: 'Pesanan',
            href: '/admin/orders',
        },
        {
            title: 'Detail',
            href: '/admin/orders',
        },
    ],
};

