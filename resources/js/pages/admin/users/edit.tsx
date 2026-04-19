import { Form, Head, Link } from '@inertiajs/react';
import { index as usersIndex, update } from '@/routes/admin/users';

type Props = {
    userData: {
        id: number;
        name: string;
        email: string;
        role: 'admin' | 'cashier' | 'kitchen';
    };
};

export default function AdminUsersEdit({ userData }: Props) {
    return (
        <>
            <Head title={`Edit ${userData.name}`} />

            <div className="space-y-6 p-4 md:p-6">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h1 className="font-heading text-3xl text-[#2C1A0E]">Edit Pengguna</h1>
                        <p className="text-sm text-[#7B4A22]">Perbarui data akun pengguna.</p>
                    </div>
                    <Link href={usersIndex()} className="text-sm text-[#7B4A22] underline">
                        Kembali
                    </Link>
                </div>

                <section className="max-w-xl rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                    <Form {...update.form({ user: userData.id })} className="space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <Field
                                    label="Nama"
                                    name="name"
                                    defaultValue={userData.name}
                                    error={errors.name}
                                />
                                <Field
                                    label="Email"
                                    name="email"
                                    type="email"
                                    defaultValue={userData.email}
                                    error={errors.email}
                                />
                                <Field
                                    label="Password Baru (opsional)"
                                    name="password"
                                    type="password"
                                    error={errors.password}
                                />
                                <Field
                                    label="Konfirmasi Password"
                                    name="password_confirmation"
                                    type="password"
                                    error={errors.password_confirmation}
                                />
                                <div className="space-y-1">
                                    <label className="text-sm text-[#7B4A22]">Role</label>
                                    <select
                                        name="role"
                                        defaultValue={userData.role}
                                        className="h-9 w-full rounded-md border border-[#E8CFA0] px-3 text-sm"
                                    >
                                        <option value="admin">Admin</option>
                                        <option value="cashier">Kasir</option>
                                        <option value="kitchen">Dapur</option>
                                    </select>
                                </div>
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
    type = 'text',
    defaultValue,
    error,
}: {
    label: string;
    name: string;
    type?: string;
    defaultValue?: string;
    error?: string;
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

AdminUsersEdit.layout = {
    breadcrumbs: [
        {
            title: 'Pengguna',
            href: usersIndex(),
        },
        {
            title: 'Edit',
            href: '/admin/users/edit',
        },
    ],
};

