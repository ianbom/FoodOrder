import { Head, Link } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/format';
import { menu } from '@/routes/customer';
import type { CustomerOrder } from '@/types/customer';

type Props = {
    order: CustomerOrder;
};

export default function Confirmation({ order }: Props) {
    const isPaid = order.payment_status === 'paid';

    return (
        <>
            <Head title="Pesanan Berhasil" />

            <main className="min-h-screen bg-[#FAF4EC] px-4 py-8">
                <section className="mx-auto w-full max-w-2xl rounded-2xl border border-[#E8CFA0] bg-[#FFFDF9] p-6 shadow-sm">
                    <div className="mb-5 flex flex-col items-center text-center">
                        <CheckCircle2 className="mb-3 size-14 text-[#B8864E]" />
                        <h1 className="font-heading text-3xl text-[#2C1A0E]">Pesanan Berhasil!</h1>
                        <p className="mt-1 text-sm text-[#7B4A22]">
                            Kode pesanan Anda:
                            <span className="ml-1 rounded-md bg-[#F4E8D0] px-2 py-1 font-semibold text-[#3E2410]">
                                #{order.order_code}
                            </span>
                        </p>
                        <Badge
                            className={`mt-3 ${
                                isPaid
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-amber-100 text-amber-700'
                            }`}
                        >
                            {isPaid
                                ? 'Pembayaran dikonfirmasi'
                                : 'Menunggu pembayaran di kasir'}
                        </Badge>
                    </div>

                    <div className="space-y-2 rounded-xl border border-[#E8CFA0] bg-[#FAF4EC] p-4">
                        {order.items.map((item) => (
                            <div
                                key={item.id}
                                className="flex items-start justify-between gap-3 text-sm text-[#5C3317]"
                            >
                                <span>
                                    {item.quantity}x {item.product.name}
                                </span>
                                <span>{formatCurrency(item.subtotal)}</span>
                            </div>
                        ))}
                        <div className="mt-3 border-t border-[#E8CFA0] pt-2">
                            <div className="flex justify-between text-sm text-[#5C3317]">
                                <span>Subtotal</span>
                                <span>{formatCurrency(order.subtotal)}</span>
                            </div>
                            <div className="flex justify-between text-sm text-[#5C3317]">
                                <span>Pajak</span>
                                <span>{formatCurrency(order.tax)}</span>
                            </div>
                            <div className="flex justify-between text-base font-semibold text-[#2C1A0E]">
                                <span>Total</span>
                                <span>{formatCurrency(order.total_amount)}</span>
                            </div>
                        </div>
                    </div>

                    {order.customer_email || order.customer_phone ? (
                        <p className="mt-4 text-center text-sm text-[#7B4A22]">
                            Notifikasi telah dikirimkan ke kontak Anda.
                        </p>
                    ) : null}

                    <Button
                        asChild
                        className="mt-6 h-11 w-full rounded-lg bg-[#5C3317] text-white hover:bg-[#7B4A22]"
                    >
                        <Link href={menu()}>Pesan Lagi</Link>
                    </Button>
                </section>
            </main>
        </>
    );
}
