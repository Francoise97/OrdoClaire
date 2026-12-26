<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('audio_segments', function (Blueprint $table) {
            $table->id();
            $table->string('segment_key', 40);
            $table->enum('language', ['fr', 'ee', 'kbp']);
            $table->string('label_fr', 200);
            $table->string('file_path', 255);
            $table->unsignedInteger('duration_ms')->nullable();
            $table->timestamps();

            $table->unique(['segment_key', 'language']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audio_segments');
    }
};
