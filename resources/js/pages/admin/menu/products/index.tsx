import { Form, Head, Link } from '@inertiajs/react';
import { formatCurrency } from '@/lib/format';
import { create, destroy, edit, index as productsIndex } from '@/routes/admin/products';

type PaginatorLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type Paginator<T> = {
    data: T[];
    links: PaginatorLink[];
};

type ProductRow = {
    id: number;
    name: string;
    price: number | string;
    is_available: boolean;
    created_at: string;
    category: {
        id: number;
        name: string;
    } | null;
    primary_image: {
        image_path: string;
    } | null;
};

type Props = {
    products: Paginator<ProductRow>;
    categories: Array<{ id: number; name: string }>;
    filters: {
        search: string;
        category_id: number | null;
        is_available: string;
    };
};

export default function AdminProductsIndex({ products, categories, filters }: Props) {
    return (
        <>
            <Head title="Produk" />

            <div className="space-y-6 p-4 md:p-6">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h1 className="font-heading text-3xl text-[#2C1A0E]">Produk Menu</h1>
                        <p className="text-sm text-[#7B4A22]">Kelola item menu dan ketersediaannya.</p>
                    </div>
                    <Link
                        href={create()}
                        className="rounded-md bg-[#2C1A0E] px-4 py-2 text-sm text-white"
                    >
                        Tambah Produk
                    </Link>
                </div>

                <section className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                    <Form {...productsIndex.form()} className="grid gap-3 md:grid-cols-4">
                        <input
                            name="search"
                            defaultValue={filters.search}
                            placeholder="Cari produk"
                            className="h-9 rounded-md border border-[#E8CFA0] px-3 text-sm"
                        />
                        <select
                            name="category_id"
                            defaultValue={filters.category_id ? String(filters.category_id) : ''}
                            className="h-9 rounded-md border border-[#E8CFA0] px-3 text-sm"
                        >
                            <option value="">Semua kategori</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                        <select
                            name="is_available"
                            defaultValue={filters.is_available}
                            className="h-9 rounded-md border border-[#E8CFA0] px-3 text-sm"
                        >
                            <option value="">Semua status</option>
                            <option value="1">Tersedia</option>
                            <option value="0">Habis</option>
                        </select>
                        <button className="rounded-md border border-[#E8CFA0] px-3 text-sm">Filter</button>
                    </Form>
                </section>

                <section className="overflow-hidden rounded-xl border border-[#E8CFA0] bg-[#FFFDF9]">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-[#FAF4EC] text-left text-[#7B4A22]">
                                <tr>
                                    <th className="px-4 py-2">Foto</th>
                                    <th className="px-4 py-2">Nama</th>
                                    <th className="px-4 py-2">Kategori</th>
                                    <th className="px-4 py-2">Harga</th>
                                    <th className="px-4 py-2">Tersedia</th>
                                    <th className="px-4 py-2">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.data.map((product) => (
                                    <tr key={product.id} className="border-t border-[#F4E8D0]">
                                        <td className="px-4 py-2">
                                            {product.primary_image ? (
                                                <img
                                                    src={`/storage/${product.primary_image.image_path}`}
                                                    alt={product.name}
                                                    className="h-12 w-12 rounded-md object-cover"
                                                />
                                            ) : (
                                                <div className="h-12 w-12 rounded-md bg-[#FAF4EC]" />
                                            )}
                                        </td>
                                        <td className="px-4 py-2 font-medium text-[#2C1A0E]">
                                            {product.name}
                                        </td>
                                        <td className="px-4 py-2 text-[#7B4A22]">
                                            {product.category?.name ?? '-'}
                                        </td>
                                        <td className="px-4 py-2 text-[#7B4A22]">
                                            {formatCurrency(product.price)}
                                        </td>
                                        <td className="px-4 py-2 text-[#7B4A22]">
                                            {product.is_available ? 'Ya' : 'Tidak'}
                                        </td>
                                        <td className="px-4 py-2">
                                            <div className="flex items-center gap-2">
                                                <Link
                                                    href={edit({ product: product.id })}
                                                    className="rounded border border-[#E8CFA0] px-2 py-1 text-xs"
                                                >
                                                    Edit
                                                </Link>
                                                <Form {...destroy.form({ product: product.id })}>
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
                        {products.links.map((link) => (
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
            </div>
        </>
    );
}

AdminProductsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Produk',
            href: productsIndex(),
        },
    ],
};

