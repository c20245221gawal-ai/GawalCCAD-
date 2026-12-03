<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('disposal_manifests', 'manifest_number')) {
            Schema::table('disposal_manifests', function (Blueprint $table) {
                $table->string('manifest_number', 40)->nullable();
            });

            DB::table('disposal_manifests')->orderBy('id')->each(function ($manifest) {
                DB::table('disposal_manifests')
                    ->where('id', $manifest->id)
                    ->update(['manifest_number' => 'LEGACY-MANIFEST-'.$manifest->id]);
            });
        }

        if (! Schema::hasIndex(
            'disposal_manifests',
            'disposal_manifests_manifest_number_unique',
            'unique'
        )) {
            Schema::table('disposal_manifests', function (Blueprint $table) {
                $table->unique('manifest_number');
            });
        }

        if (! Schema::hasColumn('disposal_manifests', 'remarks')) {
            Schema::table('disposal_manifests', function (Blueprint $table) {
                $table->text('remarks')->nullable();
            });
        }
    }

    public function down(): void
    {
        // Manifest references and notes are retained to protect existing records.
    }
};
