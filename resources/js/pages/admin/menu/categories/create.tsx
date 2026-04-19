import { Form, Head, Link } from '@inertiajs/react';
import { index as categoriesIndex, store } from '@/routes/admin/categories';

export default function AdminCategoriesCreate() {
    return (
        <>
            <Head title="Tambah Kategori" />

            <div className="space-y-6 p-4 md:p-6">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h1 className="font-heading text-3xl text-[#2C1A0E]">Tambah Kategori</h1>
                        <p className="text-sm text-[#7B4A22]">Buat kategori baru untuk menu.</p>
                    </div>
                    <Link href={categoriesIndex()} className="text-sm text-[#7B4A22] underline">
                        Kembali
                    </Link>
                </div>

                <section className="max-w-xl rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                    <Form {...store.form()} className="space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <Field
                                    label="Nama Kategori"
                                    name="name"
                                    error={errors.name}
                                    placeholder="Contoh: Makanan Utama"
                                />
                                <Field
                                    label="Slug"
                                    name="slug"
                                    error={errors.slug}
                                    placeholder="makanan-utama"
                                />
                                <Field
                                    label="Urutan Tampil"
                                    name="sort_order"
                                    error={errors.sort_order}
                                    type="number"
                                    defaultValue="0"
                                />
                                <label className="flex items-center gap-2 text-sm text-[#7B4A22]">
                                    <input type="checkbox" name="is_active" defaultChecked value="1" />
                                    Aktif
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
    error,
    placeholder,
    type = 'text',
    defaultValue,
}: {
    label: string;
    name: string;
    error?: string;
    placeholder?: string;
    type?: string;
    defaultValue?: string;
}) {
    return (
        <div className="space-y-1">
            <label className="text-sm text-[#7B4A22]">{label}</label>
            <input
                type={type}
                name={name}
                defaultValue={defaultValue}
                placeholder={placeholder}
                className="h-9 w-full rounded-md border border-[#E8CFA0] px-3 text-sm"
            />
            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    );
}

AdminCategoriesCreate.layout = {
    breadcrumbs: [
        {
            title: 'Kategori',
            href: categoriesIndex(),
        },
        {
            title: 'Tambah',
            href: '/admin/categories/create',
        },
    ],
};

