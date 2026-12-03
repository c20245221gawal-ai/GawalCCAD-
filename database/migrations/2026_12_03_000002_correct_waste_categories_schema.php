<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('waste_categories', 'code')
            && Schema::hasColumn('waste_categories', 'waste_code')) {
            Schema::table('waste_categories', function (Blueprint $table) {
                $table->renameColumn('waste_code', 'code');
            });
        }

        if (! Schema::hasColumn('waste_categories', 'name')
            && Schema::hasColumn('waste_categories', 'category_name')) {
            Schema::table('waste_categories', function (Blueprint $table) {
                $table->renameColumn('category_name', 'name');
            });
        }

        if (! Schema::hasColumn('waste_categories', 'fee_per_kg')
            && Schema::hasColumn('waste_categories', 'processing_fee_per_kg')) {
            Schema::table('waste_categories', function (Blueprint $table) {
                $table->renameColumn('processing_fee_per_kg', 'fee_per_kg');
            });
        }

        if (! Schema::hasColumn('waste_categories', 'code')) {
            Schema::table('waste_categories', function (Blueprint $table) {
                $table->string('code', 30)->nullable();
            });

            DB::table('waste_categories')->orderBy('id')->each(function ($category) {
                DB::table('waste_categories')
                    ->where('id', $category->id)
                    ->update(['code' => 'LEGACY-'.$category->id]);
            });

            Schema::table('waste_categories', function (Blueprint $table) {
                $table->unique('code');
            });
        }

        if (! Schema::hasColumn('waste_categories', 'name')) {
            Schema::table('waste_categories', function (Blueprint $table) {
                $table->string('name')->nullable();
            });
        }

        if (! Schema::hasColumn('waste_categories', 'description')) {
            Schema::table('waste_categories', function (Blueprint $table) {
                $table->text('description')->nullable();
            });
        }

        if (! Schema::hasColumn('waste_categories', 'hazard_class')) {
            Schema::table('waste_categories', function (Blueprint $table) {
                $table->string('hazard_class', 50)->nullable();
            });
        }

        if (! Schema::hasColumn('waste_categories', 'fee_per_kg')) {
            Schema::table('waste_categories', function (Blueprint $table) {
                $table->decimal('fee_per_kg', 12, 2)->nullable();
            });

            DB::table('waste_categories')->update(['fee_per_kg' => 0]);
        }

        if (! Schema::hasColumn('waste_categories', 'is_active')) {
            Schema::table('waste_categories', function (Blueprint $table) {
                $table->boolean('is_active')->default(true);
            });
        }

        if (! Schema::hasColumn('waste_categories', 'created_at')) {
            Schema::table('waste_categories', function (Blueprint $table) {
                $table->timestamp('created_at')->nullable();
            });
        }

        if (! Schema::hasColumn('waste_categories', 'updated_at')) {
            Schema::table('waste_categories', function (Blueprint $table) {
                $table->timestamp('updated_at')->nullable();
            });
        }
    }

    public function down(): void
    {
        // Existing category data and legacy column names must remain recoverable.
    }
};
