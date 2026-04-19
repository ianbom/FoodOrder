import { Form, Head, Link } from '@inertiajs/react';
import { index as categoriesIndex, update } from '@/routes/admin/categories';

type Props = {
    category: {
        id: number;
        name: string;
        slug: string;
        sort_order: number;
        is_active: boolean;
    };
};

export default function AdminCategoriesEdit({ category }: Props) {
    return (
        <>
            <Head title={`Edit ${category.name}`} />

            <div className="space-y-6 p-4 md:p-6">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h1 className="font-heading text-3xl text-[#2C1A0E]">Edit Kategori</h1>
                        <p className="text-sm text-[#7B4A22]">Perbarui detail kategori.</p>
                    </div>
                    <Link href={categoriesIndex()} className="text-sm text-[#7B4A22] underline">
                        Kembali
                    </Link>
                </div>

                <section className="max-w-xl rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                    <Form {...update.form({ category: category.id })} className="space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <Field
                                    label="Nama Kategori"
                                    name="name"
                                    error={errors.name}
                                    defaultValue={category.name}
                                />
                                <Field
                                    label="Slug"
                                    name="slug"
                                    error={errors.slug}
                                    defaultValue={category.slug}
                                />
                                <Field
                                    label="Urutan Tampil"
                                    name="sort_order"
                                    error={errors.sort_order}
                                    type="number"
                                    defaultValue={String(category.sort_order)}
                                />
                                <label className="flex items-center gap-2 text-sm text-[#7B4A22]">
                                    <input
                                        type="checkbox"
                                        name="is_active"
                                        defaultChecked={category.is_active}
                                        value="1"
                                    />
                                    Aktif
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
            </div>
        </>
    );
}

function Field({
    label,
    name,
    error,
    defaultValue,
    type = 'text',
}: {
    label: string;
    name: string;
    error?: string;
    defaultValue?: string;
    type?: string;
}) {
    return (
        <div className="space-y-1">
            <label className="text-sm text-[#7B4A22]">{label}</label>
            <input
                type={type}
                name={name}
                defaultValue={defaultValue}
                className="h-9 w-full rounded-md border border-[#E8CFA0] px-3 text-sm"
            />
            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    );
}

AdminCategoriesEdit.layout = {
    breadcrumbs: [
        {
            title: 'Kategori',
            href: categoriesIndex(),
        },
        {
            title: 'Edit',
            href: '/admin/categories/edit',
        },
    ],
};

