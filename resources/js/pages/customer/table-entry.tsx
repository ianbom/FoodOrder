import { Form, Head, Link } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { menu } from '@/routes/customer';
import { store } from '@/routes/customer/table-entry';

type Props = {
    activeTable: {
        id: number;
        number: string;
    } | null;
};

export default function TableEntry({ activeTable }: Props) {
    return (
        <>
            <Head title="Mulai Pesan" />

            <main className="min-h-screen bg-[#FAF4EC] px-4 py-8">
                <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md items-center">
                    <Card className="w-full rounded-2xl border-[#E8CFA0] bg-[#FFFDF9] shadow-sm">
                        <CardHeader className="space-y-2 text-center">
                            <p className="text-sm text-[#7B4A22]">Website Pemesanan Makanan</p>
                            <CardTitle className="font-heading text-3xl text-[#2C1A0E]">
                                Selamat Datang
                            </CardTitle>
                            <p className="text-sm text-[#7B4A22]">
                                Masukkan nomor meja Anda untuk mulai memesan.
                            </p>
                        </CardHeader>
                        <CardContent>
                            <Form {...store.form()} className="space-y-4">
                                {({ processing, errors }) => (
                                    <>
                                        <div className="space-y-2">
                                            <label
                                                htmlFor="table_number"
                                                className="text-sm font-medium text-[#3E2410]"
                                            >
                                                Nomor meja
                                            </label>
                                            <Input
                                                id="table_number"
                                                name="table_number"
                                                placeholder="contoh: A1, B3, 5"
                                                className="h-11 rounded-lg border-[#E8CFA0] bg-[#FAF4EC]"
                                                autoFocus
                                                required
                                            />
                                            <InputError message={errors.table_number} />
                                        </div>

                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="h-11 w-full rounded-lg bg-[#5C3317] text-white hover:bg-[#7B4A22]"
                                        >
                                            Mulai Pesan
                                        </Button>
                                    </>
                                )}
                            </Form>

                            {activeTable ? (
                                <div className="mt-5 rounded-lg border border-[#E8CFA0] bg-[#FAF4EC] p-3 text-sm text-[#5C3317]">
                                    Sesi aktif di meja <strong>{activeTable.number}</strong>.{' '}
                                    <Link href={menu()} className="font-semibold underline">
                                        Lanjut ke menu
                                    </Link>
                                </div>
                            ) : null}
                        </CardContent>
                    </Card>
                </div>
            </main>
        </>
    );
}
