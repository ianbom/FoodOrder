<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\DiningTable;
use Inertia\Inertia;
use Inertia\Response;

class MenuController extends Controller
{
    public function index(): Response
    {
        $table = DiningTable::query()->findOrFail(session('table.id'));

        $categories = Category::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->with([
                'products' => fn ($query) => $query
                    ->orderBy('name')
                    ->with(['images', 'primaryImage']),
            ])
            ->get();

        return Inertia::render('customer/menu/index', [
            'table' => [
                'id' => $table->id,
                'number' => $table->table_number,
            ],
            'categories' => $categories,
        ]);
    }
}
