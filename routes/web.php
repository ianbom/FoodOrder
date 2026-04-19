<?php

use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Admin\PaymentController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\ProductImageController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\TableController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Customer\CartController;
use App\Http\Controllers\Customer\CheckoutController;
use App\Http\Controllers\Customer\MenuController;
use App\Http\Controllers\Customer\OrderController;
use App\Http\Controllers\Customer\PaymentStatusController;
use App\Http\Controllers\Customer\TableSessionController;
use App\Http\Controllers\PaymentWebhookController;
use App\Http\Middleware\EnsureTableSession;
use Illuminate\Support\Facades\Route;

Route::get('/', [TableSessionController::class, 'create'])->name('home');
Route::post('table/enter', [TableSessionController::class, 'store'])->name('customer.table-entry.store');

Route::middleware(EnsureTableSession::class)->group(function () {
    Route::get('menu', [MenuController::class, 'index'])->name('customer.menu');
    Route::get('cart', [CartController::class, 'index'])->name('customer.cart');
    Route::get('checkout', [CheckoutController::class, 'index'])->name('customer.checkout');
    Route::post('order', [OrderController::class, 'store'])->name('customer.order.store');
    Route::get('order/confirmation', [OrderController::class, 'confirmation'])->name('customer.order.confirmation');
});

Route::get('payment/status', [PaymentStatusController::class, 'index'])->name('customer.payment.status');
Route::post('payment/webhook', PaymentWebhookController::class)->name('payment.webhook');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth'])
    ->group(function () {
        Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

        Route::get('orders', [AdminOrderController::class, 'index'])->name('orders.index');
        Route::get('orders/{order}', [AdminOrderController::class, 'show'])->name('orders.show');
        Route::delete('orders/{order}', [AdminOrderController::class, 'destroy'])->name('orders.destroy');
        Route::patch('orders/{order}/status', [AdminOrderController::class, 'updateStatus'])->name('orders.update-status');
        Route::patch('orders/{order}/payment', [AdminOrderController::class, 'updatePayment'])->name('orders.update-payment');

        Route::get('payment', [PaymentController::class, 'index'])->name('payment.index');
        Route::post('payment/{order}/confirm', [PaymentController::class, 'confirm'])
            ->middleware('throttle:30,1')
            ->name('payment.confirm');
        Route::post('payment/{order}/cancel', [PaymentController::class, 'cancel'])->name('payment.cancel');

        Route::get('tables', [TableController::class, 'index'])->name('tables.index');

        Route::middleware('role:admin')->group(function () {
            Route::resource('tables', TableController::class)
                ->except(['index', 'show'])
                ->parameters(['tables' => 'table']);

            Route::resource('categories', CategoryController::class)->except(['show']);
            Route::patch('categories/reorder', [CategoryController::class, 'reorder'])->name('categories.reorder');

            Route::resource('products', ProductController::class)->except(['show']);
            Route::post('products/{product}/images', [ProductImageController::class, 'store'])->name('products.images.store');
            Route::delete('products/{product}/images/{image}', [ProductImageController::class, 'destroy'])->name('products.images.destroy');
            Route::patch('products/{product}/images/{image}/primary', [ProductImageController::class, 'setPrimary'])->name('products.images.primary');
            Route::patch('products/{product}/images/reorder', [ProductImageController::class, 'reorder'])->name('products.images.reorder');

            Route::resource('users', UserController::class)->except(['show']);
        });

        Route::middleware('role:admin,cashier')->group(function () {
            Route::get('reports', [ReportController::class, 'index'])->name('reports.index');
            Route::get('reports/export', [ReportController::class, 'export'])->name('reports.export');
        });
    });

require __DIR__.'/settings.php';
