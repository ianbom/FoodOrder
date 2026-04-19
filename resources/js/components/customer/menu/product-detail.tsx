import { Minus, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { formatCurrency, toNumber } from '@/lib/format';
import type { MenuProduct } from '@/types/customer';

type Props = {
    product: MenuProduct | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onAdd: (product: MenuProduct, quantity: number, notes: string) => void;
};

export default function ProductDetail({
    product,
    open,
    onOpenChange,
    onAdd,
}: Props) {
    const [quantity, setQuantity] = useState(1);
    const [notes, setNotes] = useState('');

    const coverImage = useMemo(() => {
        if (!product) {
            return null;
        }

        return product.primary_image?.image_path ?? product.images[0]?.image_path ?? null;
    }, [product]);

    if (!product) {
        return null;
    }

    const isOutOfStock = !product.is_available;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto border-[#E8CFA0] bg-[#FFFDF9] p-0 sm:max-w-lg">
                {coverImage ? (
                    <img
                        src={coverImage}
                        alt={product.name}
                        className="h-56 w-full rounded-t-xl object-cover"
                        loading="lazy"
                    />
                ) : null}

                <div className="space-y-4 p-5">
                    <DialogHeader className="space-y-2 text-left">
                        <DialogTitle className="font-heading text-2xl text-[#2C1A0E]">
                            {product.name}
                        </DialogTitle>
                        <DialogDescription className="text-sm text-[#7B4A22]">
                            {product.description || 'Tanpa deskripsi produk.'}
                        </DialogDescription>
                        <p className="text-base font-semibold text-[#5C3317]">
                            {formatCurrency(product.price)}
                        </p>
                    </DialogHeader>

                    <div className="space-y-2">
                        <label
                            htmlFor="product-notes"
                            className="text-sm font-medium text-[#3E2410]"
                        >
                            Catatan untuk item ini (opsional)
                        </label>
                        <textarea
                            id="product-notes"
                            value={notes}
                            onChange={(event) => setNotes(event.target.value)}
                            placeholder="Contoh: tanpa bawang"
                            className="min-h-20 w-full rounded-lg border border-[#E8CFA0] bg-[#FAF4EC] px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-[#B8864E]"
                        />
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-[#E8CFA0] bg-[#FAF4EC] p-2">
                        <span className="text-sm font-medium text-[#3E2410]">Jumlah</span>
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="border-[#E8CFA0] bg-white"
                                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                                aria-label="Kurangi jumlah"
                            >
                                <Minus className="size-4" />
                            </Button>
                            <span className="w-8 text-center text-sm font-semibold text-[#2C1A0E]">
                                {quantity}
                            </span>
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="border-[#E8CFA0] bg-white"
                                onClick={() => setQuantity((value) => value + 1)}
                                aria-label="Tambah jumlah"
                            >
                                <Plus className="size-4" />
                            </Button>
                        </div>
                    </div>

                    <Button
                        type="button"
                        disabled={isOutOfStock}
                        className="h-11 w-full rounded-lg bg-[#5C3317] text-white hover:bg-[#7B4A22]"
                        onClick={() => {
                            onAdd(product, quantity, notes);
                            onOpenChange(false);
                        }}
                    >
                        {isOutOfStock
                            ? 'Stok habis'
                            : `Tambah ke Pesanan (${formatCurrency(
                                  toNumber(product.price) * quantity,
                              )})`}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
