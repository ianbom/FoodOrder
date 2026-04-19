import { Form, Head, Link, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { index as productsIndex, update } from '@/routes/admin/products';
import { destroy, primary, reorder, store } from '@/routes/admin/products/images';

type ProductImage = {
    id: number;
    image_path: string;
    is_primary: boolean;
    sort_order: number;
};

type Props = {
    product: {
        id: number;
        name: string;
        category_id: number;
        description: string | null;
        price: number | string;
        is_available: boolean;
        images: ProductImage[];
    };
    categories: Array<{
        id: number;
        name: string;
    }>;
};

export default function AdminProductsEdit({ product, categories }: Props) {
    const [imageOrder, setImageOrder] = useState<number[]>(
        [...product.images]
            .sort((a, b) => a.sort_order - b.sort_order)
            .map((image) => image.id),
    );
    const imagesById = useMemo(
        () => Object.fromEntries(product.images.map((image) => [image.id, image])),
        [product.images],
    );

    const moveImage = (index: number, direction: 'up' | 'down') => {
        const target = direction === 'up' ? index - 1 : index + 1;

        if (target < 0 || target >= imageOrder.length) {
            return;
        }

        const updated = [...imageOrder];
        [updated[index], updated[target]] = [updated[target], updated[index]];
        setImageOrder(updated);
    };

    const submitReorder = () => {
        router.patch(
            reorder({ product: product.id }).url,
            {
                image_ids: imageOrder,
            },
            {
                preserveScroll: true,
            },
        );
    };

    return (
        <>
            <Head title={`Edit ${product.name}`} />

            <div className="space-y-6 p-4 md:p-6">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h1 className="font-heading text-3xl text-[#2C1A0E]">Edit Produk</h1>
                        <p className="text-sm text-[#7B4A22]">Perbarui informasi produk dan gambar.</p>
                    </div>
                    <Link href={productsIndex()} className="text-sm text-[#7B4A22] underline">
                        Kembali
                    </Link>
                </div>

                <section className="max-w-2xl rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                    <Form {...update.form({ product: product.id })} className="space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <Field
                                    label="Nama Produk"
                                    name="name"
                                    defaultValue={product.name}
                                    error={errors.name}
                                />
                                <div className="space-y-1">
                                    <label className="text-sm text-[#7B4A22]">Kategori</label>
                                    <select
                                        name="category_id"
                                        defaultValue={String(product.category_id)}
                                        className="h-9 w-full rounded-md border border-[#E8CFA0] px-3 text-sm"
                                    >
                                        {categories.map((category) => (
                                            <option key={category.id} value={category.id}>
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.category_id && (
                                        <p className="text-xs text-red-600">{errors.category_id}</p>
                                    )}
                                </div>
                                <Field
                                    label="Harga"
                                    name="price"
                                    type="number"
                                    defaultValue={String(product.price)}
                                    error={errors.price}
                                />
                                <div className="space-y-1">
                                    <label className="text-sm text-[#7B4A22]">Deskripsi</label>
                                    <textarea
                                        name="description"
                                        rows={4}
                                        defaultValue={product.description ?? ''}
                                        className="w-full rounded-md border border-[#E8CFA0] px-3 py-2 text-sm"
                                    />
                                </div>
                                <label className="flex items-center gap-2 text-sm text-[#7B4A22]">
                                    <input
                                        type="checkbox"
                                        name="is_available"
                                        value="1"
                                        defaultChecked={product.is_available}
                                    />
                                    Tersedia
                                </label>
                                <button
                                    disabled={processing}
                                    className="rounded-md bg-[#2C1A0E] px-4 py-2 text-sm text-white disabled:opacity-60"
                                >
                                    Simpan Perubahan
                                </button>
                            </>
                        )}
                    </Form>
                </section>

                <section className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                    <h2 className="mb-3 text-sm font-semibold text-[#2C1A0E]">Upload Gambar</h2>
                    <Form {...store.form({ product: product.id })} className="space-y-3">
                        {({ processing, errors }) => (
                            <>
                                <input
                                    type="file"
                                    name="images[]"
                                    multiple
                                    accept="image/jpeg,image/png,image/webp"
                                    className="w-full rounded-md border border-[#E8CFA0] p-2 text-sm"
                                />
                                {errors.images && <p className="text-xs text-red-600">{errors.images}</p>}
                                <button
                                    disabled={processing}
                                    className="rounded-md border border-[#E8CFA0] px-4 py-2 text-sm text-[#7B4A22]"
                                >
                                    Upload Gambar
                                </button>
                            </>
                        )}
                    </Form>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {product.images.map((image) => (
                            <div
                                key={image.id}
                                className="space-y-2 rounded-lg border border-[#E8CFA0] p-3"
                            >
                                <img
                                    src={`/storage/${image.image_path}`}
                                    alt={product.name}
                                    className="h-32 w-full rounded-md object-cover"
                                />
                                <p className="text-xs text-[#7B4A22]">
                                    Urutan: {image.sort_order}{' '}
                                    {image.is_primary ? '(Utama)' : ''}
                                </p>
                                {!image.is_primary && (
                                    <Form {...primary.form({ product: product.id, image: image.id })}>
                                        <button className="w-full rounded border border-[#E8CFA0] px-2 py-1 text-xs">
                                            Jadikan Utama
                                        </button>
                                    </Form>
                                )}
                                <Form {...destroy.form({ product: product.id, image: image.id })}>
                                    <button className="w-full rounded border border-red-600 px-2 py-1 text-xs text-red-700">
                                        Hapus
                                    </button>
                                </Form>
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 rounded-lg bg-[#FAF4EC] p-3">
                        <p className="mb-2 text-xs text-[#7B4A22]">
                            Urutkan gambar dengan tombol naik/turun lalu simpan.
                        </p>
                        <div className="space-y-2">
                            {imageOrder.map((imageId, index) => {
                                const image = imagesById[imageId];

                                if (!image) {
                                    return null;
                                }

                                return (
                                    <div
                                        key={image.id}
                                        className="grid grid-cols-[1fr_120px] gap-2"
                                    >
                                        <div className="h-9 rounded-md border border-[#E8CFA0] px-3 leading-9 text-sm text-[#2C1A0E]">
                                            {image.image_path}
                                        </div>
                                        <div className="flex gap-1">
                                            <button
                                                type="button"
                                                onClick={() => moveImage(index, 'up')}
                                                className="w-full rounded border border-[#E8CFA0] px-2 text-xs"
                                            >
                                                Naik
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => moveImage(index, 'down')}
                                                className="w-full rounded border border-[#E8CFA0] px-2 text-xs"
                                            >
                                                Turun
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                            <button
                                type="button"
                                onClick={submitReorder}
                                className="rounded-md border border-[#E8CFA0] px-4 py-2 text-sm text-[#7B4A22]"
                            >
                                Simpan Urutan
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}

function Field({
    label,
    name,
    defaultValue,
    error,
    type = 'text',
}: {
    label: string;
    name: string;
    defaultValue?: string;
    error?: string;
    type?: string;
}) {
    return (
        <div className="space-y-1">
            <label className="text-sm text-[#7B4A22]">{label}</label>
            <input
                name={name}
                type={type}
                defaultValue={defaultValue}
                className="h-9 w-full rounded-md border border-[#E8CFA0] px-3 text-sm"
            />
            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    );
}

AdminProductsEdit.layout = {
    breadcrumbs: [
        {
            title: 'Produk',
            href: productsIndex(),
        },
        {
            title: 'Edit',
            href: '/admin/products/edit',
        },
    ],
};

