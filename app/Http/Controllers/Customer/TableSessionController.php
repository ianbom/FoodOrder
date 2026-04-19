<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\EnterTableRequest;
use App\Models\DiningTable;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class TableSessionController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('customer/table-entry', [
            'activeTable' => $this->activeTable(),
        ]);
    }

    public function store(EnterTableRequest $request): RedirectResponse
    {
        $table = DiningTable::query()
            ->where('table_number', $request->string('table_number')->toString())
            ->firstOrFail();

        $request->session()->put([
            'table.id' => $table->id,
            'table.number' => $table->table_number,
        ]);

        return redirect()->route('customer.menu');
    }

    protected function activeTable(): ?array
    {
        if (! session()->has('table.id')) {
            return null;
        }

        return [
            'id' => session('table.id'),
            'number' => session('table.number'),
        ];
    }
}
