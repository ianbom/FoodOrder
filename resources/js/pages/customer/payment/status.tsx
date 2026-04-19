import { Head, Link, router } from '@inertiajs/react';
import type { FormEvent} from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/format';
import { confirmation } from '@/routes/customer/order';
import { status as paymentStatusRoute } from '@/routes/customer/payment';
import type { CustomerOrder } from '@/types/customer';

type Props = {
    code: string;
    order: CustomerOrder | null;
};

export default function PaymentStatus({ code, order }: Props) {
    const [orderCode, setOrderCode] = useState(code);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.visit(
            paymentStatusRoute({
                query: {
                    code: orderCode,
                },
            }).url,
        );
    }

    const paymentLabel =
        order?.payment_status === 'paid'
            ? 'Lunas'
            : order?.payment_status === 'failed'
              ? 'Dibatalkan / Gagal'
              : order?.payment_status === 'refunded'
                ? 'Refund'
                : 'Menunggu Pembayaran';

    return (
        <>
            <Head title="Status Pembayaran" />

            <main className="min-h-screen bg-[#FAF4EC] px-4 py-8">
                <section className="mx-auto w-full max-w-xl space-y-4 rounded-2xl border border-[#E8CFA0] bg-[#FFFDF9] p-6 shadow-sm">
                    <h1 className="font-heading text-3xl text-[#2C1A0E]">Status Pembayaran</h1>
                    <p className="text-sm text-[#7B4A22]">
                        Masukkan kode pesanan untuk melihat status pembayaran terkini.
                    </p>

                    <form onSubmit={submit} className="space-y-3">
                        <Input
                            value={orderCode}
                            onChange={(event) => setOrderCode(event.target.value)}
                            placeholder="Contoh: ORD-A1-001"
                            className="h-11 rounded-lg border-[#E8CFA0] bg-[#FAF4EC]"
                        />
                        <Button
                            type="submit"
                            className="h-11 w-full rounded-lg bg-[#5C3317] text-white hover:bg-[#7B4A22]"
                        >
                            Cek Status
                        </Button>
                    </form>

                    {order ? (
                        <div className="space-y-2 rounded-xl border border-[#E8CFA0] bg-[#FAF4EC] p-4 text-sm">
                            <div className="flex justify-between text-[#5C3317]">
                                <span>Kode Pesanan</span>
                                <span className="font-semibold text-[#2C1A0E]">
                                    #{order.order_code}
                                </span>
                            </div>
                            <div className="flex justify-between text-[#5C3317]">
                                <span>Status</span>
                                <span className="font-semibold text-[#2C1A0E]">
                                    {paymentLabel}
                                </span>
                            </div>
                            <div className="flex justify-between text-[#5C3317]">
                                <span>Total</span>
                                <span className="font-semibold text-[#2C1A0E]">
                                    {formatCurrency(order.total_amount)}
                                </span>
                            </div>
                            <Button asChild variant="outline" className="mt-2 border-[#E8CFA0]">
                                <Link
                                    href={confirmation({
                                        query: { code: order.order_code },
                                    }).url}
                                >
                                    Lihat Detail Pesanan
                                </Link>
                            </Button>
                        </div>
                    ) : code ? (
                        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
                            Pesanan tidak ditemukan untuk kode tersebut.
                        </p>
                    ) : null}
                </section>
            </main>
        </>
    );
}
