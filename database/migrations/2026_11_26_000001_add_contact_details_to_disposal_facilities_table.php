<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('disposal_facilities', function (Blueprint $table) {
            if (! Schema::hasColumn('disposal_facilities', 'address')) {
                $table->string('address', 1000)->nullable();
            }
            if (! Schema::hasColumn('disposal_facilities', 'contact_person')) {
                $table->string('contact_person')->nullable();
            }
            if (! Schema::hasColumn('disposal_facilities', 'contact_number')) {
                $table->string('contact_number', 13)->nullable();
            }
            if (! Schema::hasColumn('disposal_facilities', 'permit_expiration_date')) {
                $table->date('permit_expiration_date')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('disposal_facilities', function (Blueprint $table) {
            $table->dropColumn([
                'address',
                'contact_person',
                'contact_number',
                'permit_expiration_date',
            ]);
        });
    }
};
