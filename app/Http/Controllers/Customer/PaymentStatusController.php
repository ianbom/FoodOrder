<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Inertia\Inertia;
use Inertia\Response;

class PaymentStatusController extends Controller
{
    public function index(): Response
    {
        $code = request()->string('code')->toString();

        $order = blank($code)
            ? null
            : Order::query()
                ->with(['table', 'items.product'])
                ->where('order_code', $code)
                ->first();

        return Inertia::render('customer/payment/status', [
            'code' => $code,
            'order' => $order,
        ]);
    }
}
