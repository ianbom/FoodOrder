<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductImageSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach (CustomerMenuData::menu() as $products) {
            foreach ($products as $productData) {
                $product = Product::query()
                    ->where('name', $productData['name'])
                    ->first();

                if (! $product) {
                    continue;
                }

                foreach ($productData['images'] as $imageIndex => $imagePath) {
                    $product->images()->updateOrCreate(
                        [
                            'product_id' => $product->id,
                            'image_path' => $imagePath,
                        ],
                        [
                            'is_primary' => $imageIndex === 0,
                            'sort_order' => $imageIndex,
                        ],
                    );
                }
            }
        }
    }
}
