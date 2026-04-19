<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTableRequest;
use App\Http\Requests\Admin\UpdateTableRequest;
use App\Models\DiningTable;
use App\Models\Order;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;

class TableController extends Controller
{
    public function index(): Response
    {
        $query = DiningTable::query()->orderBy('table_number');

        $status = request()->string('status')->toString();
        if (filled($status)) {
            $query->where('status', $status);
        }

        return Inertia::render('admin/tables/index', [
            'tables' => $query->paginate(15)->withQueryString(),
            'mapTables' => DiningTable::query()
                ->orderBy('table_number')
                ->get(['id', 'table_number', 'status', 'capacity']),
            'filters' => [
                'status' => $status,
            ],
        ]);
    }

    public function create(): Response
    {
        if (! request()->user()?->hasRole('admin')) {
            throw new HttpException(403, 'Hanya admin yang dapat menambah meja.');
        }

        return Inertia::render('admin/tables/create');
    }

    public function store(StoreTableRequest $request)
    {
        if (! $request->user()?->hasRole('admin')) {
            throw new HttpException(403, 'Hanya admin yang dapat menambah meja.');
        }

        DiningTable::query()->create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Meja berhasil ditambahkan.']);

        return to_route('admin.tables.index');
    }

    public function edit(DiningTable $table): Response
    {
        if (! request()->user()?->hasRole('admin')) {
            throw new HttpException(403, 'Hanya admin yang dapat mengubah meja.');
        }

        return Inertia::render('admin/tables/edit', [
            'table' => $table,
        ]);
    }

    public function update(UpdateTableRequest $request, DiningTable $table)
    {
        if (! $request->user()?->hasRole('admin')) {
            throw new HttpException(403, 'Hanya admin yang dapat mengubah meja.');
        }

        $table->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Meja berhasil diperbarui.']);

        return to_route('admin.tables.index');
    }

    public function destroy(DiningTable $table)
    {
        if (! request()->user()?->hasRole('admin')) {
            throw new HttpException(403, 'Hanya admin yang dapat menghapus meja.');
        }

        $hasActiveOrders = Order::query()
            ->where('table_id', $table->id)
            ->whereNotIn('status', ['completed', 'cancelled'])
            ->exists();

        if ($hasActiveOrders) {
            throw ValidationException::withMessages([
                'table' => 'Meja dengan order aktif tidak dapat dihapus.',
            ]);
        }

        $table->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Meja berhasil dihapus.']);

        return back();
    }
}
