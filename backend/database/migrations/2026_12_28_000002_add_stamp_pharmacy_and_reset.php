<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('facilities', 'stamp_path')) {
            Schema::table('facilities', function (Blueprint $table) {
                $table->string('stamp_path')->nullable()->after('address');
            });
        }

        if (! Schema::hasColumn('prescriptions', 'dispensed_at')) {
            Schema::table('prescriptions', function (Blueprint $table) {
                $table->timestamp('dispensed_at')->nullable();
                $table->foreignId('dispensed_by')->nullable()->constrained('users')->nullOnDelete();
                $table->foreignId('dispensed_facility_id')->nullable()->constrained('facilities')->nullOnDelete();
            });
        }

        if (! Schema::hasTable('password_reset_tokens')) {
            Schema::create('password_reset_tokens', function (Blueprint $table) {
                $table->string('email')->primary();
                $table->string('token');
                $table->timestamp('created_at')->nullable();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('prescriptions', 'dispensed_at')) {
            Schema::table('prescriptions', function (Blueprint $table) {
                $table->dropConstrainedForeignId('dispensed_facility_id');
                $table->dropConstrainedForeignId('dispensed_by');
                $table->dropColumn('dispensed_at');
            });
        }
        if (Schema::hasColumn('facilities', 'stamp_path')) {
            Schema::table('facilities', function (Blueprint $table) {
                $table->dropColumn('stamp_path');
            });
        }
        Schema::dropIfExists('password_reset_tokens');
    }
};