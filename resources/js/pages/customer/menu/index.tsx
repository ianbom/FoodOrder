import { Head, Link } from '@inertiajs/react';
import { ShoppingCart } from 'lucide-react';
import { useMemo, useState } from 'react';
import ProductDetail from '@/components/customer/menu/product-detail';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, toNumber } from '@/lib/format';
import { cart as cartRoute } from '@/routes/customer';
import { useCartStore } from '@/stores/cart-store';
import type { MenuCategory, MenuProduct, TableSession } from '@/types/customer';

type Props = {
    table: TableSession;
    categories: MenuCategory[];
};

export default function MenuIndex({ table, categories }: Props) {
    const addItem = useCartStore((state) => state.addItem);
    const productQuantity = useCartStore((state) => state.productQuantity);
    const itemCount = useCartStore((state) => state.itemCount());
    const subtotal = useCartStore((state) => state.subtotal());
    const [activeProduct, setActiveProduct] = useState<MenuProduct | null>(null);

    const hasCartItems = itemCount > 0;
    const categoryIds = useMemo(() => categories.map((category) => category.id), [categories]);

    return (
        <>
            <Head title="Menu" />

            <main className="min-h-screen bg-[#FAF4EC] pb-28">
                <header className="sticky top-0 z-20 border-b border-[#E8CFA0] bg-[#FFFDF9]/95 backdrop-blur">
                    <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3">
                        <div>
                            <p className="font-heading text-xl text-[#2C1A0E]">Food Order</p>
                            <p className="text-sm text-[#7B4A22]">Meja {table.number}</p>
                        </div>
                        {hasCartItems ? (
                            <Link
                                href={cartRoute()}
                                className="rounded-lg bg-[#5C3317] px-3 py-2 text-xs font-semibold text-white"
                            >
                                {itemCount} item
                            </Link>
                        ) : null}
                    </div>
                    <div className="mx-auto w-full max-w-5xl overflow-x-auto px-4 pb-3">
                        <div className="flex min-w-max gap-2">
                            {categories.map((category) => (
                                <button
                                    key={category.id}
                                    type="button"
                                    onClick={() =>
                                        document
                                            .getElementById(`category-${category.id}`)
                                            ?.scrollIntoView({
                                                behavior: 'smooth',
                                                block: 'start',
                                            })
                                    }
                                    className="rounded-lg border border-[#E8CFA0] bg-[#F4E8D0] px-3 py-1.5 text-sm text-[#3E2410] transition hover:bg-[#E8CFA0]"
                                >
                                    {category.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </header>

                <section className="mx-auto w-full max-w-5xl space-y-8 px-4 py-6">
                    {categories
                        .filter((category) => categoryIds.includes(category.id))
                        .map((category) => (
                            <div key={category.id} id={`category-${category.id}`}>
                                <h2 className="mb-4 font-heading text-2xl text-[#2C1A0E]">
                                    {category.name}
                                </h2>
                                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                                    {category.products.map((product) => {
                                        const coverImage =
                                            product.primary_image?.image_path ??
                                            product.images[0]?.image_path ??
                                            null;
                                        const qtyInCart = productQuantity(product.id);

                                        return (
                                            <article
                                                key={product.id}
                                                className="relative overflow-hidden rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] shadow-sm"
                                            >
                                                <button
                                                    type="button"
                                                    className="w-full text-left"
                                                    onClick={() => setActiveProduct(product)}
                                                >
                                                    <div className="relative h-32 w-full">
                                                        {coverImage ? (
                                                            <img
                                                                src={coverImage}
                                                                alt={product.name}
                                                                loading="lazy"
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="h-full w-full bg-[#F4E8D0]" />
                                                        )}
                                                        {!product.is_available ? (
                                                            <div className="absolute inset-0 flex items-center justify-center bg-[#1C0F06]/55">
                                                                <Badge className="bg-[#B8864E] text-[#1C0F06]">
                                                                    Habis
                                                                </Badge>
                                                            </div>
                                                        ) : null}
                                                    </div>
                                                    <div className="space-y-1 p-3">
                                                        <p className="line-clamp-2 text-sm font-semibold text-[#2C1A0E]">
                                                            {product.name}
                                                        </p>
                                                        <p className="text-xs font-medium text-[#7B4A22]">
                                                            {formatCurrency(product.price)}
                                                        </p>
                                                        {qtyInCart > 0 ? (
                                                            <p className="text-xs text-[#5C3317]">
                                                                Di keranjang: {qtyInCart}
                                                            </p>
                                                        ) : null}
                                                    </div>
                                                </button>
                                                <Button
                                                    type="button"
                                                    disabled={!product.is_available}
                                                    onClick={() =>
                                                        addItem({
                                                            product_id: product.id,
                                                            name: product.name,
                                                            image_path: coverImage,
                                                            unit_price: toNumber(product.price),
                                                            quantity: 1,
                                                        })
                                                    }
                                                    className="absolute right-2 bottom-2 size-8 rounded-full bg-[#5C3317] p-0 text-white hover:bg-[#7B4A22]"
                                                    aria-label={`Tambah ${product.name}`}
                                                >
                                                    +
                                                </Button>
                                            </article>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                </section>

                <ProductDetail
                    key={activeProduct?.id ?? 'empty'}
                    open={activeProduct !== null}
                    product={activeProduct}
                    onOpenChange={(open) => {
                        if (!open) {
                            setActiveProduct(null);
                        }
                    }}
                    onAdd={(product, quantity, notes) => {
                        addItem({
                            product_id: product.id,
                            name: product.name,
                            image_path:
                                product.primary_image?.image_path ??
                                product.images[0]?.image_path ??
                                null,
                            unit_price: toNumber(product.price),
                            quantity,
                            notes,
                        });
                    }}
                />

                {hasCartItems ? (
                    <Link
                        href={cartRoute()}
                        className="fixed right-4 bottom-4 z-30 flex items-center gap-2 rounded-xl bg-[#5C3317] px-4 py-3 text-sm font-semibold text-white shadow-lg"
                    >
                        <ShoppingCart className="size-4" />
                        <span>
                            {itemCount} item • {formatCurrency(subtotal)}
                        </span>
                    </Link>
                ) : null}
            </main>
        </>
    );
}
