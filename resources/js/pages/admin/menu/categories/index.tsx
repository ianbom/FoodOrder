import { Form, Head, Link } from '@inertiajs/react';
import {
    create,
    destroy,
    edit,
    index as categoriesIndex,
    reorder,
} from '@/routes/admin/categories';

type PaginatorLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type Paginator<T> = {
    data: T[];
    links: PaginatorLink[];
};

type CategoryRow = {
    id: number;
    name: string;
    slug: string;
    sort_order: number;
    is_active: boolean;
    products_count: number;
};

type Props = {
    categories: Paginator<CategoryRow>;
    filters: {
        search: string;
    };
};

export default function AdminCategoriesIndex({ categories, filters }: Props) {
    return (
        <>
            <Head title="Kategori" />

            <div className="space-y-6 p-4 md:p-6">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h1 className="font-heading text-3xl text-[#2C1A0E]">Kategori Menu</h1>
                        <p className="text-sm text-[#7B4A22]">Kelola kategori menu dan urutan tampil.</p>
                    </div>
                    <Link
                        href={create()}
                        className="rounded-md bg-[#2C1A0E] px-4 py-2 text-sm text-white"
                    >
                        Tambah Kategori
                    </Link>
                </div>

                <section className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                    <Form {...categoriesIndex.form()} className="flex max-w-md gap-2">
                        <input
                            name="search"
                            defaultValue={filters.search}
                            placeholder="Cari kategori"
                            className="h-9 w-full rounded-md border border-[#E8CFA0] px-3 text-sm"
                        />
                        <button className="rounded-md border border-[#E8CFA0] px-3 text-sm">Cari</button>
                    </Form>
                </section>

                <section className="overflow-hidden rounded-xl border border-[#E8CFA0] bg-[#FFFDF9]">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-[#FAF4EC] text-left text-[#7B4A22]">
                                <tr>
                                    <th className="px-4 py-2">Nama</th>
                                    <th className="px-4 py-2">Slug</th>
                                    <th className="px-4 py-2">Urutan</th>
                                    <th className="px-4 py-2">Status</th>
                                    <th className="px-4 py-2">Produk</th>
                                    <th className="px-4 py-2">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {categories.data.map((category) => (
                                    <tr key={category.id} className="border-t border-[#F4E8D0]">
                                        <td className="px-4 py-2 font-medium text-[#2C1A0E]">
                                            {category.name}
                                        </td>
                                        <td className="px-4 py-2 text-[#7B4A22]">{category.slug}</td>
                                        <td className="px-4 py-2 text-[#7B4A22]">{category.sort_order}</td>
                                        <td className="px-4 py-2 text-[#7B4A22]">
                                            {category.is_active ? 'Aktif' : 'Nonaktif'}
                                        </td>
                                        <td className="px-4 py-2 text-[#7B4A22]">
                                            {category.products_count}
                                        </td>
                                        <td className="px-4 py-2">
                                            <div className="flex items-center gap-2">
                                                <Link
                                                    href={edit({ category: category.id })}
                                                    className="rounded border border-[#E8CFA0] px-2 py-1 text-xs"
                                                >
                                                    Edit
                                                </Link>
                                                <Form {...destroy.form({ category: category.id })}>
                                                    <button className="rounded border border-red-600 px-2 py-1 text-xs text-red-700">
                                                        Hapus
                                                    </button>
                                                </Form>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-wrap gap-2 border-t border-[#F4E8D0] p-3">
                        {categories.links.map((link) => (
                            <Link
                                key={link.label}
                                href={link.url ?? '#'}
                                preserveScroll
                                className={`rounded-md px-3 py-1 text-sm ${
                                    link.active
                                        ? 'bg-[#2C1A0E] text-white'
                                        : 'border border-[#E8CFA0] text-[#7B4A22]'
                                } ${!link.url ? 'pointer-events-none opacity-40' : ''}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                </section>

                <section className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                    <h2 className="mb-2 text-sm font-semibold text-[#2C1A0E]">Simpan Ulang Urutan Kategori</h2>
                    <p className="mb-3 text-xs text-[#7B4A22]">
                        Masukkan urutan tampil secara manual lalu simpan.
                    </p>
                    <Form {...reorder.form()} className="space-y-2">
                        {categories.data.map((category, index) => (
                            <div key={category.id} className="grid grid-cols-[1fr_100px] gap-2">
                                <input
                                    type="hidden"
                                    name={`orders[${index}][id]`}
                                    value={category.id}
                                />
                                <div className="h-9 rounded-md border border-[#E8CFA0] px-3 leading-9 text-sm text-[#2C1A0E]">
                                    {category.name}
                                </div>
                                <input
                                    type="number"
                                    name={`orders[${index}][sort_order]`}
                                    defaultValue={category.sort_order}
                                    className="h-9 rounded-md border border-[#E8CFA0] px-3 text-sm"
                                />
                            </div>
                        ))}
                        <button className="rounded-md bg-[#2C1A0E] px-4 py-2 text-sm text-white">
                            Simpan Urutan
                        </button>
                    </Form>
                </section>
            </div>
        </>
    );
}

AdminCategoriesIndex.layout = {
    breadcrumbs: [
        {
            title: 'Kategori',
            href: categoriesIndex(),
        },
    ],
};

