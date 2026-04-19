<?php

namespace Database\Seeders;

use App\Models\DiningTable;
use Illuminate\Database\Seeder;

class DiningTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach (['A1', 'A2', 'B1', 'B2', 'C1'] as $tableNumber) {
            DiningTable::query()->updateOrCreate(
                ['table_number' => $tableNumber],
                ['capacity' => 4, 'status' => 'available'],
            );
        }
    }
}
