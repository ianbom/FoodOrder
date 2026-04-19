<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReorderProductImageRequest;
use App\Http\Requests\Admin\StoreProductImageRequest;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Symfony\Component\HttpKernel\Exception\HttpException;

class ProductImageController extends Controller
{
    public function store(StoreProductImageRequest $request, Product $product)
    {
        $this->ensureAdmin();

        $nextSortOrder = (int) $product->images()->max('sort_order');

        foreach ($request->file('images', []) as $index => $file) {
            $path = $file->store('products', 'public');

            $product->images()->create([
                'image_path' => $path,
                'is_primary' => ! $product->images()->exists() && $index === 0,
                'sort_order' => $nextSortOrder + $index + 1,
            ]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Gambar berhasil diunggah.']);

        return back();
    }

    public function destroy(Product $product, ProductImage $image)
    {
        $this->ensureAdmin();
        $this->ensureImageBelongsToProduct($product, $image);

        if (str_starts_with($image->image_path, 'products/')) {
            Storage::disk('public')->delete($image->image_path);
        }

        $wasPrimary = $image->is_primary;
        $image->delete();

        if ($wasPrimary) {
            $product->images()->orderBy('sort_order')->first()?->update(['is_primary' => true]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Gambar berhasil dihapus.']);

        return back();
    }

    public function setPrimary(Product $product, ProductImage $image)
    {
        $this->ensureAdmin();
        $this->ensureImageBelongsToProduct($product, $image);

        $product->images()->update(['is_primary' => false]);
        $image->update(['is_primary' => true]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Gambar utama diperbarui.']);

        return back();
    }

    public function reorder(ReorderProductImageRequest $request, Product $product)
    {
        $this->ensureAdmin();

        $imageIds = $request->validated('image_ids');
        $ownedImageIds = $product->images()->pluck('id')->all();

        foreach ($imageIds as $imageId) {
            if (! in_array($imageId, $ownedImageIds, true)) {
                throw new HttpException(422, 'Urutan gambar tidak valid.');
            }
        }

        foreach ($imageIds as $index => $imageId) {
            ProductImage::query()->whereKey($imageId)->update(['sort_order' => $index]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Urutan gambar diperbarui.']);

        return back();
    }

    protected function ensureAdmin(): void
    {
        if (! request()->user()?->hasRole('admin')) {
            throw new HttpException(403, 'Hanya admin yang dapat mengakses fitur ini.');
        }
    }

    protected function ensureImageBelongsToProduct(Product $product, ProductImage $image): void
    {
        if ($image->product_id !== $product->id) {
            throw new HttpException(404, 'Gambar tidak ditemukan.');
        }
    }
}
