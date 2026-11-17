
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('disposal_manifests', function (Blueprint $table) {
            $table->id();

            $table->string('manifest_number')->unique();

            $table->foreignId('generator_id')
                ->constrained('generators')
                ->onDelete('restrict');

            $table->foreignId('waste_category_id')
                ->constrained('waste_categories')
                ->onDelete('restrict');

            $table->foreignId('transporter_id')
                ->constrained('transporters')
                ->onDelete('restrict');

            $table->foreignId('disposal_facility_id')
                ->constrained('disposal_facilities')
                ->onDelete('restrict');

            $table->string('container_type');
            $table->decimal('weight_kg', 10, 2);
            $table->date('pickup_date');
            $table->decimal('processing_fee', 12, 2);
            $table->string('compliance_status')->default('Pending');

            $table->timestamps();

            $table->index('pickup_date');
            $table->index('compliance_status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('disposal_manifests');
    }
};
