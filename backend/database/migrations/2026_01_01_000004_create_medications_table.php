<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('medications', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->enum('form', ['tablet', 'syrup', 'drops', 'capsule']);
            $table->string('color_hex', 7)->default('#0B4F8A');
            $table->text('warnings')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['is_active', 'form']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('medications');
    }
};
