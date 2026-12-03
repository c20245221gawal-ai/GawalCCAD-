<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('disposal_manifests', 'processing_fee_per_kg')) {
            Schema::table('disposal_manifests', function (Blueprint $table) {
                $table->decimal('processing_fee_per_kg', 12, 2)->nullable();
            });
        }

        DB::table('disposal_manifests')
            ->whereNull('processing_fee_per_kg')
            ->orderBy('id')
            ->each(function ($manifest) {
                $rate = (float) $manifest->weight_kg > 0
                    ? round((float) $manifest->processing_fee / (float) $manifest->weight_kg, 2)
                    : (float) (DB::table('waste_categories')
                        ->where('id', $manifest->waste_category_id)
                        ->value('fee_per_kg') ?? 0);

                DB::table('disposal_manifests')
                    ->where('id', $manifest->id)
                    ->update(['processing_fee_per_kg' => $rate]);
            });
    }

    public function down(): void
    {
        // Keep historical fee-rate snapshots even if this migration is rolled back.
    }
};
