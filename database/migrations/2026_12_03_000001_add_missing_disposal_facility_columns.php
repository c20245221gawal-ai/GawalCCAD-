<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $columns = [
            'facility_type' => fn (Blueprint $table) => $table->string('facility_type')->nullable(),
            'address' => fn (Blueprint $table) => $table->string('address', 1000)->nullable(),
            'contact_person' => fn (Blueprint $table) => $table->string('contact_person')->nullable(),
            'contact_number' => fn (Blueprint $table) => $table->string('contact_number', 13)->nullable(),
            'email' => fn (Blueprint $table) => $table->string('email')->nullable(),
            'permit_expiration_date' => fn (Blueprint $table) => $table->date('permit_expiration_date')->nullable(),
        ];

        foreach ($columns as $column => $definition) {
            if (! Schema::hasColumn('disposal_facilities', $column)) {
                Schema::table('disposal_facilities', $definition);
            }
        }
    }

    public function down(): void
    {
        // Some columns may predate this migration, so rollback must not drop existing facility data.
    }
};
