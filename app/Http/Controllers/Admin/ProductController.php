<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreProductRequest;
use App\Http\Requests\Admin\UpdateProductRequest;
use App\Models\Category;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;

class ProductController extends Controller
{
    public function index(): Response
    {
        $query = Product::query()
            ->with(['category:id,name', 'primaryImage:id,product_id,image_path'])
            ->latest('created_at');

        $search = request()->string('search')->toString();
        if (filled($search)) {
            $query->where('name', 'like', "%{$search}%");
        }

        $categoryId = request()->integer('category_id');
        if ($categoryId > 0) {
            $query->where('category_id', $categoryId);
        }

        $availability = request()->string('is_available')->toString();
        if (filled($availability)) {
            $query->where('is_available', $availability === '1');
        }

        return Inertia::render('admin/menu/products/index', [
            'products' => $query->paginate(15)->withQueryString(),
            'categories' => Category::query()->orderBy('sort_order')->get(['id', 'name']),
            'filters' => [
                'search' => $search,
                'category_id' => $categoryId > 0 ? $categoryId : null,
                'is_available' => $availability,
            ],
        ]);
    }

    public function create(): Response
    {
        $this->ensureAdmin();

        return Inertia::render('admin/menu/products/create', [
            'categories' => Category::query()->orderBy('sort_order')->get(['id', 'name']),
        ]);
    }

    public function store(StoreProductRequest $request)
    {
        $this->ensureAdmin();

        Product::query()->create([
            ...$request->validated(),
            'is_available' => (bool) ($request->validated('is_available') ?? true),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Produk berhasil ditambahkan.']);

        return to_route('admin.products.index');
    }

    public function edit(Product $product): Response
    {
        $this->ensureAdmin();

        return Inertia::render('admin/menu/products/edit', [
            'product' => $product->load(['images', 'category']),
            'categories' => Category::query()->orderBy('sort_order')->get(['id', 'name']),
        ]);
    }

    public function update(UpdateProductRequest $request, Product $product)
    {
        $this->ensureAdmin();

        $product->update([
            ...$request->validated(),
            'is_available' => (bool) ($request->validated('is_available') ?? true),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Produk berhasil diperbarui.']);

        return to_route('admin.products.index');
    }

    public function destroy(Product $product)
    {
        $this->ensureAdmin();

        if (OrderItem::query()->where('product_id', $product->id)->exists()) {
            throw ValidationException::withMessages([
                'product' => 'Produk yang sudah digunakan pada order tidak dapat dihapus.',
            ]);
        }

        foreach ($product->images as $image) {
            if (str_starts_with($image->image_path, 'products/')) {
                Storage::disk('public')->delete($image->image_path);
            }
        }

        $product->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Produk berhasil dihapus.']);

        return back();
    }

    protected function ensureAdmin(): void
    {
        if (! request()->user()?->hasRole('admin')) {
            throw new HttpException(403, 'Hanya admin yang dapat mengakses fitur ini.');
        }
    }
}
