<?php

namespace Database\Seeders;

class CustomerMenuData
{
    /**
     * @return array<string, array<int, array{name: string, description: string, price: int, images: array<int, string>}>>
     */
    public static function menu(): array
    {
        return [
            'Makanan Utama' => [
                [
                    'name' => 'Nasi Goreng Spesial',
                    'description' => 'Nasi goreng dengan telur, ayam, dan kerupuk.',
                    'price' => 32000,
                    'images' => ['https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1200&q=80'],
                ],
                [
                    'name' => 'Ayam Bakar Madu',
                    'description' => 'Ayam bakar bumbu madu dengan sambal dan lalapan.',
                    'price' => 42000,
                    'images' => ['https://images.unsplash.com/photo-1604908176997-431f9c4a4c2a?auto=format&fit=crop&w=1200&q=80'],
                ],
            ],
            'Minuman' => [
                [
                    'name' => 'Es Kopi Susu Gula Aren',
                    'description' => 'Espresso, susu segar, dan gula aren.',
                    'price' => 22000,
                    'images' => ['https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1200&q=80'],
                ],
                [
                    'name' => 'Lychee Tea',
                    'description' => 'Teh melati dingin dengan buah leci.',
                    'price' => 18000,
                    'images' => ['https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=1200&q=80'],
                ],
            ],
            'Dessert' => [
                [
                    'name' => 'Chocolate Lava Cake',
                    'description' => 'Cake cokelat hangat dengan lelehan di tengah.',
                    'price' => 28000,
                    'images' => ['https://images.unsplash.com/photo-1541783245831-57d6fb0926d3?auto=format&fit=crop&w=1200&q=80'],
                ],
            ],
        ];
    }
}
