import { Form, Head, Link } from '@inertiajs/react';
import { create, destroy, edit, index as usersIndex } from '@/routes/admin/users';

type PaginatorLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type Paginator<T> = {
    data: T[];
    links: PaginatorLink[];
};

type UserRow = {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'cashier' | 'kitchen';
    created_at: string;
};

type Props = {
    users: Paginator<UserRow>;
    filters: {
        search: string;
        role: string;
    };
};

export default function AdminUsersIndex({ users, filters }: Props) {
    return (
        <>
            <Head title="Pengguna" />

            <div className="space-y-6 p-4 md:p-6">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h1 className="font-heading text-3xl text-[#2C1A0E]">Manajemen Pengguna</h1>
                        <p className="text-sm text-[#7B4A22]">Kelola akun admin, kasir, dan dapur.</p>
                    </div>
                    <Link
                        href={create()}
                        className="rounded-md bg-[#2C1A0E] px-4 py-2 text-sm text-white"
                    >
                        Tambah Pengguna
                    </Link>
                </div>

                <section className="rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                    <Form {...usersIndex.form()} className="grid gap-3 md:grid-cols-3">
                        <input
                            name="search"
                            defaultValue={filters.search}
                            placeholder="Cari nama / email"
                            className="h-9 rounded-md border border-[#E8CFA0] px-3 text-sm"
                        />
                        <select
                            name="role"
                            defaultValue={filters.role}
                            className="h-9 rounded-md border border-[#E8CFA0] px-3 text-sm"
                        >
                            <option value="">Semua role</option>
                            <option value="admin">Admin</option>
                            <option value="cashier">Kasir</option>
                            <option value="kitchen">Dapur</option>
                        </select>
                        <button className="rounded-md border border-[#E8CFA0] px-3 text-sm">Filter</button>
                    </Form>
                </section>

                <section className="overflow-hidden rounded-xl border border-[#E8CFA0] bg-[#FFFDF9]">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-[#FAF4EC] text-left text-[#7B4A22]">
                                <tr>
                                    <th className="px-4 py-2">Nama</th>
                                    <th className="px-4 py-2">Email</th>
                                    <th className="px-4 py-2">Role</th>
                                    <th className="px-4 py-2">Tanggal Bergabung</th>
                                    <th className="px-4 py-2">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.data.map((user) => (
                                    <tr key={user.id} className="border-t border-[#F4E8D0]">
                                        <td className="px-4 py-2 font-medium text-[#2C1A0E]">
                                            {user.name}
                                        </td>
                                        <td className="px-4 py-2 text-[#7B4A22]">{user.email}</td>
                                        <td className="px-4 py-2 capitalize text-[#7B4A22]">
                                            {user.role}
                                        </td>
                                        <td className="px-4 py-2 text-[#7B4A22]">
                                            {new Date(user.created_at).toLocaleDateString('id-ID')}
                                        </td>
                                        <td className="px-4 py-2">
                                            <div className="flex items-center gap-2">
                                                <Link
                                                    href={edit({ user: user.id })}
                                                    className="rounded border border-[#E8CFA0] px-2 py-1 text-xs"
                                                >
                                                    Edit
                                                </Link>
                                                <Form {...destroy.form({ user: user.id })}>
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
                        {users.links.map((link) => (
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

AdminUsersIndex.layout = {
    breadcrumbs: [
        {
            title: 'Pengguna',
            href: usersIndex(),
        },
    ],
};

