import { Form, Head, Link } from '@inertiajs/react';
import { index as tablesIndex, update } from '@/routes/admin/tables';

type Props = {
    table: {
        id: number;
        table_number: string;
        capacity: number;
        status: 'available' | 'occupied' | 'reserved';
    };
};

export default function AdminTablesEdit({ table }: Props) {
    return (
        <>
            <Head title={`Edit Meja ${table.table_number}`} />

            <div className="space-y-6 p-4 md:p-6">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h1 className="font-heading text-3xl text-[#2C1A0E]">Edit Meja</h1>
                        <p className="text-sm text-[#7B4A22]">Perbarui detail meja restoran.</p>
                    </div>
                    <Link href={tablesIndex()} className="text-sm text-[#7B4A22] underline">
                        Kembali
                    </Link>
                </div>

                <section className="max-w-xl rounded-xl border border-[#E8CFA0] bg-[#FFFDF9] p-4">
                    <Form {...update.form({ table: table.id })} className="space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <div className="space-y-1">
                                    <label className="text-sm text-[#7B4A22]">Nomor Meja</label>
                                    <input
                                        name="table_number"
                                        defaultValue={table.table_number}
                                        maxLength={10}
                                        className="h-9 w-full rounded-md border border-[#E8CFA0] px-3 text-sm"
                                    />
                                    {errors.table_number && (
                                        <p className="text-xs text-red-600">{errors.table_number}</p>
                                    )}
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm text-[#7B4A22]">Kapasitas</label>
                                    <input
                                        type="number"
                                        name="capacity"
                                        min={1}
                                        max={20}
                                        defaultValue={table.capacity}
                                        className="h-9 w-full rounded-md border border-[#E8CFA0] px-3 text-sm"
                                    />
                                    {errors.capacity && (
                                        <p className="text-xs text-red-600">{errors.capacity}</p>
                                    )}
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm text-[#7B4A22]">Status</label>
                                    <select
                                        name="status"
                                        defaultValue={table.status}
                                        className="h-9 w-full rounded-md border border-[#E8CFA0] px-3 text-sm"
                                    >
                                        <option value="available">Available</option>
                                        <option value="occupied">Occupied</option>
                                        <option value="reserved">Reserved</option>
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

AdminTablesEdit.layout = {
    breadcrumbs: [
        {
            title: 'Meja',
            href: tablesIndex(),
        },
        {
            title: 'Edit',
            href: '/admin/tables/edit',
        },
    ],
};

