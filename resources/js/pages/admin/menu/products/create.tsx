import { Form, Head, Link } from '@inertiajs/react';
import { index as productsIndex, store } from '@/routes/admin/products';

type Props = {
    categories: Array<{
        id: number;
        name: string;
    }>;
};

export default function AdminProductsCreate({ categories }: Props) {
    return (
        <>
            <Head title="Tambah Produk" />

            <div className="space-y-6 p-4 md:p-6">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h1 className="font-heading text-3xl text-[#2C1A0E]">Tambah Produk</h1>
                        <p className="text-sm text-[#7B4A22]">Buat item menu baru.</p>
                    </div>
                    <Link href={productsIndex()} className="text-sm text-[#7B4A22] underline">
                        Kembali
                    </Link>
                </div>

                <section className="max-w-2xl rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                    <Form {...store.form()} className="space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <Field label="Nama Produk" name="name" error={errors.name} />
                                <div className="space-y-1">
                                    <label className="text-sm text-[#7B4A22]">Kategori</label>
                                    <select
                                        name="category_id"
                                        className="h-9 w-full rounded-md border border-[#E8CFA0] px-3 text-sm"
                                    >
                                        <option value="">Pilih kategori</option>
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
                                <Field label="Harga" name="price" type="number" error={errors.price} />
                                <div className="space-y-1">
                                    <label className="text-sm text-[#7B4A22]">Deskripsi</label>
                                    <textarea
                                        name="description"
                                        rows={4}
                                        className="w-full rounded-md border border-[#E8CFA0] px-3 py-2 text-sm"
                                    />
                                    {errors.description && (
                                        <p className="text-xs text-red-600">{errors.description}</p>
                                    )}
                                </div>
                                <label className="flex items-center gap-2 text-sm text-[#7B4A22]">
                                    <input type="checkbox" name="is_available" defaultChecked value="1" />
                                    Tersedia
                                </label>
                                <button
                                    disabled={processing}
                                    className="rounded-md bg-[#2C1A0E] px-4 py-2 text-sm text-white disabled:opacity-60"
                                >
                                    Simpan
                                </button>
                            </>
                        )}
                    </Form>
                </section>
            </div>
        </>
    );
}

function Field({
    label,
    name,
    type = 'text',
    error,
}: {
    label: string;
    name: string;
    type?: string;
    error?: string;
}) {
    return (
        <div className="space-y-1">
            <label className="text-sm text-[#7B4A22]">{label}</label>
            <input
                name={name}
                type={type}
                className="h-9 w-full rounded-md border border-[#E8CFA0] px-3 text-sm"
            />
            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    );
}

AdminProductsCreate.layout = {
    breadcrumbs: [
        {
            title: 'Produk',
            href: productsIndex(),
        },
        {
            title: 'Tambah',
            href: '/admin/products/create',
        },
    ],
};

