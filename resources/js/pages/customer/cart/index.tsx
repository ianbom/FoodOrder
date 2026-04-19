import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/format';
import { checkout, menu } from '@/routes/customer';
import { useCartStore } from '@/stores/cart-store';
import type { TableSession } from '@/types/customer';

type Props = {
    table: TableSession;
    taxRate: number;
};

export default function CartIndex({ table, taxRate }: Props) {
    const items = useCartStore((state) => state.items);
    const orderNotes = useCartStore((state) => state.orderNotes);
    const setOrderNotes = useCartStore((state) => state.setOrderNotes);
    const updateQuantity = useCartStore((state) => state.updateQuantity);
    const removeItem = useCartStore((state) => state.removeItem);
    const setItemNotes = useCartStore((state) => state.setItemNotes);

    const subtotal = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    return (
        <>
            <Head title="Keranjang" />

            <main className="min-h-screen bg-[#FAF4EC] pb-32">
                <header className="sticky top-0 z-20 border-b border-[#E8CFA0] bg-[#FFFDF9]/95 backdrop-blur">
                    <div className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-3">
                        <Link
                            href={menu()}
                            className="rounded-lg border border-[#E8CFA0] p-2 text-[#5C3317]"
                        >
                            <ArrowLeft className="size-4" />
                        </Link>
                        <div>
                            <h1 className="font-heading text-2xl text-[#2C1A0E]">
                                Keranjang Pesanan
                            </h1>
                            <p className="text-sm text-[#7B4A22]">Meja {table.number}</p>
                        </div>
                    </div>
                </header>

                <section className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6">
                    {items.length === 0 ? (
                        <div className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-6 text-center">
                            <p className="mb-4 text-sm text-[#7B4A22]">
                                Keranjang Anda masih kosong.
                            </p>
                            <Button
                                asChild
                                className="rounded-lg bg-[#5C3317] text-white hover:bg-[#7B4A22]"
                            >
                                <Link href={menu()}>Lihat Menu</Link>
                            </Button>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-3">
                                {items.map((item) => (
                                    <article
                                        key={item.key}
                                        className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-3"
                                    >
                                        <div className="flex gap-3">
                                            <div className="h-16 w-16 overflow-hidden rounded-lg bg-[#F4E8D0]">
                                                {item.image_path ? (
                                                    <img
                                                        src={item.image_path}
                                                        alt={item.name}
                                                        className="h-full w-full object-cover"
                                                        loading="lazy"
                                                    />
                                                ) : null}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-semibold text-[#2C1A0E]">
                                                    {item.name}
                                                </p>
                                                <p className="text-sm text-[#7B4A22]">
                                                    {formatCurrency(item.unit_price)}
                                                </p>
                                                <div className="mt-2">
                                                    <input
                                                        value={item.notes}
                                                        onChange={(event) =>
                                                            setItemNotes(
                                                                item.key,
                                                                event.target.value,
                                                            )
                                                        }
                                                        placeholder="Catatan item (opsional)"
                                                        className="h-9 w-full rounded-md border border-[#E8CFA0] bg-[#FAF4EC] px-2 text-xs outline-none focus:ring-2 focus:ring-[#B8864E]"
                                                    />
                                                </div>
                                                <div className="mt-3 flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon"
                                                            className="size-8 border-[#E8CFA0]"
                                                            onClick={() =>
                                                                updateQuantity(
                                                                    item.key,
                                                                    item.quantity - 1,
                                                                )
                                                            }
                                                            aria-label="Kurangi jumlah"
                                                        >
                                                            -
                                                        </Button>
                                                        <span className="w-7 text-center text-sm font-semibold">
                                                            {item.quantity}
                                                        </span>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon"
                                                            className="size-8 border-[#E8CFA0]"
                                                            onClick={() =>
                                                                updateQuantity(
                                                                    item.key,
                                                                    item.quantity + 1,
                                                                )
                                                            }
                                                            aria-label="Tambah jumlah"
                                                        >
                                                            <Plus className="size-4" />
                                                        </Button>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeItem(item.key)}
                                                        className="rounded-md p-2 text-[#B8864E] transition hover:bg-[#FAF4EC]"
                                                        aria-label="Hapus item"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>

                            <div className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                                <label
                                    htmlFor="order-notes"
                                    className="mb-2 block text-sm font-medium text-[#3E2410]"
                                >
                                    Catatan untuk pesanan ini (opsional)
                                </label>
                                <textarea
                                    id="order-notes"
                                    value={orderNotes}
                                    onChange={(event) => setOrderNotes(event.target.value)}
                                    className="min-h-20 w-full rounded-lg border border-[#E8CFA0] bg-[#FAF4EC] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#B8864E]"
                                />
                            </div>
                        </>
                    )}
                </section>

                {items.length > 0 ? (
                    <footer className="fixed right-0 bottom-0 left-0 border-t border-[#E8CFA0] bg-[#FFFDF9]">
                        <div className="mx-auto w-full max-w-3xl space-y-3 px-4 py-4">
                            <div className="text-sm text-[#5C3317]">
                                <div className="flex items-center justify-between">
                                    <span>Subtotal</span>
                                    <span>{formatCurrency(subtotal)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span>Pajak ({Math.round(taxRate * 100)}%)</span>
                                    <span>{formatCurrency(tax)}</span>
                                </div>
                                <div className="mt-1 flex items-center justify-between text-base font-semibold text-[#2C1A0E]">
                                    <span>Total</span>
                                    <span>{formatCurrency(total)}</span>
                                </div>
                            </div>
                            <Button
                                asChild
                                className="h-11 w-full rounded-lg bg-[#5C3317] text-white hover:bg-[#7B4A22]"
                            >
                                <Link href={checkout()}>Lanjut ke Checkout</Link>
                            </Button>
                        </div>
                    </footer>
                ) : null}
            </main>
        </>
    );
}
