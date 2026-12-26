<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('intake_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('prescription_item_id')->constrained('prescription_items')->cascadeOnDelete();
            $table->date('scheduled_date');
            $table->enum('time_slot', ['morning', 'noon', 'evening']);
            $table->dateTime('taken_at');
            $table->timestamps();

            $table->unique(['prescription_item_id', 'scheduled_date', 'time_slot'], 'intake_logs_unique_slot');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('intake_logs');
    }
};
