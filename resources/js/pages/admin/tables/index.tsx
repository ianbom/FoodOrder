import { Form, Head, Link } from '@inertiajs/react';
import { create, destroy, edit, index as tablesIndex } from '@/routes/admin/tables';
import type { User } from '@/types';

type PaginatorLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type Paginator<T> = {
    data: T[];
    links: PaginatorLink[];
};

type TableRow = {
    id: number;
    table_number: string;
    capacity: number;
    status: 'available' | 'occupied' | 'reserved';
    created_at: string;
};

type Props = {
    tables: Paginator<TableRow>;
    mapTables: TableRow[];
    filters: {
        status: string;
    };
    auth: {
        user: User;
    };
};

export default function AdminTablesIndex({ tables, mapTables, filters, auth }: Props) {
    const canManage = auth.user.role === 'admin';

    return (
        <>
            <Head title="Meja" />

            <div className="space-y-6 p-4 md:p-6">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h1 className="font-heading text-3xl text-[#2C1A0E]">Manajemen Meja</h1>
                        <p className="text-sm text-[#7B4A22]">Monitoring status meja dan kapasitas.</p>
                    </div>
                    {canManage && (
                        <Link
                            href={create()}
                            className="rounded-md bg-[#2C1A0E] px-4 py-2 text-sm text-white"
                        >
                            Tambah Meja
                        </Link>
                    )}
                </div>

                <section className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                    <h2 className="mb-3 text-sm font-semibold text-[#2C1A0E]">Peta Status Meja</h2>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
                        {mapTables.map((table) => (
                            <div
                                key={table.id}
                                className={`rounded-lg border p-3 text-sm ${
                                    table.status === 'available'
                                        ? 'border-green-200 bg-green-50 text-green-700'
                                        : table.status === 'occupied'
                                          ? 'border-yellow-200 bg-yellow-50 text-yellow-700'
                                          : 'border-zinc-200 bg-zinc-50 text-zinc-700'
                                }`}
                            >
                                <p className="font-semibold">Meja {table.table_number}</p>
                                <p className="capitalize">{table.status}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="overflow-hidden rounded-xl border border-[#E8CFA0] bg-[#FFFDF9]">
                    <div className="border-b border-[#F4E8D0] p-4">
                        <Form {...tablesIndex.form()} className="flex max-w-xs gap-2">
                            <select
                                name="status"
                                defaultValue={filters.status}
                                className="h-9 w-full rounded-md border border-[#E8CFA0] px-3 text-sm"
                            >
                                <option value="">Semua status</option>
                                <option value="available">Available</option>
                                <option value="occupied">Occupied</option>
                                <option value="reserved">Reserved</option>
                            </select>
                            <button className="rounded-md border border-[#E8CFA0] px-3 text-sm">
                                Filter
                            </button>
                        </Form>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-[#FAF4EC] text-left text-[#7B4A22]">
                                <tr>
                                    <th className="px-4 py-2">Nomor Meja</th>
                                    <th className="px-4 py-2">Kapasitas</th>
                                    <th className="px-4 py-2">Status</th>
                                    <th className="px-4 py-2">Tanggal Dibuat</th>
                                    {canManage && <th className="px-4 py-2">Aksi</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {tables.data.map((table) => (
                                    <tr key={table.id} className="border-t border-[#F4E8D0]">
                                        <td className="px-4 py-2 font-medium text-[#2C1A0E]">
                                            {table.table_number}
                                        </td>
                                        <td className="px-4 py-2 text-[#7B4A22]">{table.capacity}</td>
                                        <td className="px-4 py-2 capitalize text-[#7B4A22]">
                                            {table.status}
                                        </td>
                                        <td className="px-4 py-2 text-[#7B4A22]">
                                            {new Date(table.created_at).toLocaleDateString('id-ID')}
                                        </td>
                                        {canManage && (
                                            <td className="px-4 py-2">
                                                <div className="flex items-center gap-2">
                                                    <Link
                                                        href={edit({ table: table.id })}
                                                        className="rounded border border-[#E8CFA0] px-2 py-1 text-xs"
                                                    >
                                                        Edit
                                                    </Link>
                                                    <Form {...destroy.form({ table: table.id })}>
                                                        <button className="rounded border border-red-600 px-2 py-1 text-xs text-red-700">
                                                            Hapus
                                                        </button>
                                                    </Form>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-wrap gap-2 border-t border-[#F4E8D0] p-3">
                        {tables.links.map((link) => (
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

AdminTablesIndex.layout = {
    breadcrumbs: [
        {
            title: 'Meja',
            href: tablesIndex(),
        },
    ],
};

