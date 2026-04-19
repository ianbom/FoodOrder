import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import type { FormEvent} from 'react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/format';
import { cart as cartRoute, menu } from '@/routes/customer';
import { store as storeOrder } from '@/routes/customer/order';
import { status as paymentStatus } from '@/routes/customer/payment';
import { useCartStore } from '@/stores/cart-store';
import type { TableSession } from '@/types/customer';

type PaymentMethod = 'midtrans' | 'cashier';

type Props = {
    table: TableSession;
    taxRate: number;
    midtransClientKey: string | null;
    midtransIsProduction: boolean;
};

type PlaceOrderResponse = {
    order_code: string;
    payment_method: PaymentMethod;
    snap_token?: string | null;
    redirect: string;
};

export default function Checkout({
    table,
    taxRate,
    midtransClientKey,
    midtransIsProduction,
}: Props) {
    const items = useCartStore((state) => state.items);
    const orderNotes = useCartStore((state) => state.orderNotes);
    const clearCart = useCartStore((state) => state.clearCart);
    const subtotal = useMemo(
        () => items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0),
        [items],
    );
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>('');
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);

        if (!paymentMethod) {
            setError('Pilih metode pembayaran terlebih dahulu.');

            return;
        }

        if (items.length === 0) {
            setError('Keranjang masih kosong.');

            return;
        }

        setProcessing(true);

        try {
            const response = await fetch(storeOrder().url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({
                    customer_email: email || null,
                    customer_phone: phone || null,
                    payment_method: paymentMethod,
                    notes: orderNotes || null,
                    items: items.map((item) => ({
                        product_id: item.product_id,
                        quantity: item.quantity,
                        notes: item.notes || null,
                    })),
                }),
            });

            const data = (await response.json()) as PlaceOrderResponse & {
                errors?: Record<string, string[]>;
                message?: string;
            };

            if (!response.ok) {
                if (data.errors) {
                    const firstError =
                        Object.values(data.errors)[0]?.[0] ?? 'Gagal membuat pesanan.';

                    throw new Error(firstError);
                }

                throw new Error(data.message ?? 'Gagal membuat pesanan.');
            }

            if (data.payment_method === 'cashier') {
                clearCart();
                router.visit(data.redirect);

                return;
            }

            if (!midtransClientKey) {
                throw new Error('Midtrans client key belum dikonfigurasi.');
            }

            if (!data.snap_token) {
                throw new Error('Snap token Midtrans tidak tersedia.');
            }

            await loadSnapScript(midtransClientKey, midtransIsProduction);

            window.snap?.pay(data.snap_token, {
                onSuccess: () => {
                    clearCart();
                    router.visit(data.redirect);
                },
                onPending: () => {
                    router.visit(paymentStatus({ query: { code: data.order_code } }).url);
                },
                onError: () => {
                    setError('Pembayaran gagal. Silakan coba lagi.');
                },
                onClose: () => {
                    setError('Popup pembayaran ditutup. Anda bisa mencoba kembali.');
                },
            });
        } catch (submissionError) {
            setError(
                submissionError instanceof Error
                    ? submissionError.message
                    : 'Terjadi kesalahan saat checkout.',
            );
        } finally {
            setProcessing(false);
        }
    }

    return (
        <>
            <Head title="Checkout" />

            <main className="min-h-screen bg-[#FAF4EC] pb-12">
                <header className="border-b border-[#E8CFA0] bg-[#FFFDF9]">
                    <div className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-4">
                        <Link
                            href={cartRoute()}
                            className="rounded-lg border border-[#E8CFA0] p-2 text-[#5C3317]"
                        >
                            <ArrowLeft className="size-4" />
                        </Link>
                        <div>
                            <h1 className="font-heading text-2xl text-[#2C1A0E]">Checkout</h1>
                            <p className="text-sm text-[#7B4A22]">Meja {table.number}</p>
                        </div>
                    </div>
                </header>

                <section className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6">
                    {items.length === 0 ? (
                        <div className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-6 text-center">
                            <p className="mb-4 text-sm text-[#7B4A22]">
                                Keranjang kosong. Tambahkan menu terlebih dahulu.
                            </p>
                            <Button
                                asChild
                                className="rounded-lg bg-[#5C3317] text-white hover:bg-[#7B4A22]"
                            >
                                <Link href={menu()}>Kembali ke Menu</Link>
                            </Button>
                        </div>
                    ) : (
                        <form onSubmit={submit} className="space-y-4">
                            <div className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                                <h2 className="mb-3 font-semibold text-[#2C1A0E]">
                                    Ringkasan Pesanan
                                </h2>
                                <div className="space-y-2 text-sm">
                                    {items.map((item) => (
                                        <div
                                            key={item.key}
                                            className="flex items-start justify-between gap-3 text-[#5C3317]"
                                        >
                                            <span>
                                                {item.quantity}x {item.name}
                                            </span>
                                            <span>
                                                {formatCurrency(
                                                    item.quantity * item.unit_price,
                                                )}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-4 space-y-1 border-t border-[#E8CFA0] pt-3 text-sm text-[#5C3317]">
                                    <div className="flex justify-between">
                                        <span>Subtotal</span>
                                        <span>{formatCurrency(subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Pajak ({Math.round(taxRate * 100)}%)</span>
                                        <span>{formatCurrency(tax)}</span>
                                    </div>
                                    <div className="flex justify-between text-base font-semibold text-[#2C1A0E]">
                                        <span>Total</span>
                                        <span>{formatCurrency(total)}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                                <h2 className="mb-3 font-semibold text-[#2C1A0E]">
                                    Untuk notifikasi status pesanan (opsional)
                                </h2>
                                <div className="grid gap-3">
                                    <div className="space-y-1">
                                        <label
                                            htmlFor="email"
                                            className="text-sm font-medium text-[#3E2410]"
                                        >
                                            Email
                                        </label>
                                        <input
                                            id="email"
                                            type="email"
                                            value={email}
                                            onChange={(event) => setEmail(event.target.value)}
                                            placeholder="email@contoh.com"
                                            className="h-11 w-full rounded-lg border border-[#E8CFA0] bg-[#FAF4EC] px-3 text-sm outline-none focus:ring-2 focus:ring-[#B8864E]"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label
                                            htmlFor="phone"
                                            className="text-sm font-medium text-[#3E2410]"
                                        >
                                            Nomor WhatsApp
                                        </label>
                                        <input
                                            id="phone"
                                            type="tel"
                                            value={phone}
                                            onChange={(event) => setPhone(event.target.value)}
                                            placeholder="08xxxxxxxxxx"
                                            className="h-11 w-full rounded-lg border border-[#E8CFA0] bg-[#FAF4EC] px-3 text-sm outline-none focus:ring-2 focus:ring-[#B8864E]"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                                <h2 className="mb-3 font-semibold text-[#2C1A0E]">
                                    Metode Pembayaran
                                </h2>
                                <div className="grid gap-3 md:grid-cols-2">
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod('midtrans')}
                                        className={`rounded-lg border p-3 text-left transition ${
                                            paymentMethod === 'midtrans'
                                                ? 'border-[#5C3317] bg-[#F4E8D0]'
                                                : 'border-[#E8CFA0] bg-[#FFFDF9]'
                                        }`}
                                    >
                                        <p className="font-semibold text-[#2C1A0E]">
                                            Bayar Sekarang (Midtrans)
                                        </p>
                                        <p className="mt-1 text-xs text-[#7B4A22]">
                                            Transfer, QRIS, kartu kredit, e-wallet
                                        </p>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod('cashier')}
                                        className={`rounded-lg border p-3 text-left transition ${
                                            paymentMethod === 'cashier'
                                                ? 'border-[#5C3317] bg-[#F4E8D0]'
                                                : 'border-[#E8CFA0] bg-[#FFFDF9]'
                                        }`}
                                    >
                                        <p className="font-semibold text-[#2C1A0E]">
                                            Bayar ke Kasir
                                        </p>
                                        <p className="mt-1 text-xs text-[#7B4A22]">
                                            Bayar tunai/debit di kasir
                                        </p>
                                    </button>
                                </div>
                            </div>

                            {error ? (
                                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                    {error}
                                </div>
                            ) : null}

                            <Button
                                type="submit"
                                disabled={processing || !paymentMethod}
                                className="h-11 w-full rounded-lg bg-[#5C3317] text-white hover:bg-[#7B4A22]"
                            >
                                {processing ? 'Memproses...' : 'Buat Pesanan'}
                            </Button>
                        </form>
                    )}
                </section>
            </main>
        </>
    );
}

function getCsrfToken(): string {
    const token = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]');

    return token?.content ?? '';
}

function loadSnapScript(clientKey: string, isProduction: boolean): Promise<void> {
    if (window.snap) {
        return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
        const existing = document.getElementById('midtrans-snap-script');

        if (existing) {
            existing.addEventListener('load', () => resolve(), { once: true });
            existing.addEventListener(
                'error',
                () => reject(new Error('Gagal memuat Snap.js')),
                { once: true },
            );

            return;
        }

        const script = document.createElement('script');
        script.id = 'midtrans-snap-script';
        script.src = isProduction
            ? 'https://app.midtrans.com/snap/snap.js'
            : 'https://app.sandbox.midtrans.com/snap/snap.js';
        script.setAttribute('data-client-key', clientKey);
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Gagal memuat Snap.js'));

        document.body.appendChild(script);
    });
}
