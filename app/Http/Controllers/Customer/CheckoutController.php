<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\DiningTable;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function index(): Response
    {
        $table = DiningTable::query()->findOrFail(session('table.id'));

        return Inertia::render('customer/order/checkout', [
            'table' => [
                'id' => $table->id,
                'number' => $table->table_number,
            ],
            'taxRate' => 0.11,
            'midtransClientKey' => config('services.midtrans.client_key'),
            'midtransIsProduction' => (bool) config('services.midtrans.is_production', false),
        ]);
    }
}
