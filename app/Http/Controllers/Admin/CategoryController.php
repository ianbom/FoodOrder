<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReorderCategoryRequest;
use App\Http\Requests\Admin\StoreCategoryRequest;
use App\Http\Requests\Admin\UpdateCategoryRequest;
use App\Models\Category;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;

class CategoryController extends Controller
{
    public function index(): Response
    {
        $query = Category::query()
            ->withCount('products')
            ->orderBy('sort_order');

        $search = request()->string('search')->toString();
        if (filled($search)) {
            $query->where('name', 'like', "%{$search}%");
        }

        return Inertia::render('admin/menu/categories/index', [
            'categories' => $query->paginate(15)->withQueryString(),
            'filters' => ['search' => $search],
        ]);
    }

    public function create(): Response
    {
        $this->ensureAdmin();

        return Inertia::render('admin/menu/categories/create');
    }

    public function store(StoreCategoryRequest $request)
    {
        $this->ensureAdmin();

        $validated = $request->validated();

        Category::query()->create([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['slug']),
            'sort_order' => $validated['sort_order'] ?? 0,
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Kategori berhasil ditambahkan.']);

        return to_route('admin.categories.index');
    }

    public function edit(Category $category): Response
    {
        $this->ensureAdmin();

        return Inertia::render('admin/menu/categories/edit', [
            'category' => $category,
        ]);
    }

    public function update(UpdateCategoryRequest $request, Category $category)
    {
        $this->ensureAdmin();

        $validated = $request->validated();

        $category->update([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['slug']),
            'sort_order' => $validated['sort_order'] ?? 0,
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Kategori berhasil diperbarui.']);

        return to_route('admin.categories.index');
    }

    public function destroy(Category $category)
    {
        $this->ensureAdmin();

        if ($category->products()->exists()) {
            throw ValidationException::withMessages([
                'category' => 'Kategori yang masih memiliki produk tidak dapat dihapus.',
            ]);
        }

        $category->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Kategori berhasil dihapus.']);

        return back();
    }

    public function reorder(ReorderCategoryRequest $request)
    {
        $this->ensureAdmin();

        foreach ($request->validated('orders') as $row) {
            Category::query()->whereKey($row['id'])->update([
                'sort_order' => $row['sort_order'],
            ]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Urutan kategori diperbarui.']);

        return back();
    }

    protected function ensureAdmin(): void
    {
        if (! request()->user()?->hasRole('admin')) {
            throw new HttpException(403, 'Hanya admin yang dapat mengakses fitur ini.');
        }
    }
}
