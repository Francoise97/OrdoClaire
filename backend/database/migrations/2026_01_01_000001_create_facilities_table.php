<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('facilities', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->enum('type', ['hospital', 'clinic', 'cms', 'pharmacy']);
            $table->string('registration_number', 80)->unique();
            $table->string('address', 255);
            $table->boolean('is_verified')->default(false);
            $table->boolean('is_suspended')->default(false);
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();

            $table->index(['is_verified', 'is_suspended']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('facilities');
    }
};
