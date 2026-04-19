<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach (CustomerMenuData::menu() as $categoryName => $products) {
            $category = Category::query()
                ->where('slug', Str::slug($categoryName))
                ->first();

            if (! $category) {
                continue;
            }

            foreach ($products as $productData) {
                Product::query()->updateOrCreate(
                    ['name' => $productData['name']],
                    [
                        'category_id' => $category->id,
                        'description' => $productData['description'],
                        'price' => $productData['price'],
                        'is_available' => true,
                    ],
                );
            }
        }
    }
}
