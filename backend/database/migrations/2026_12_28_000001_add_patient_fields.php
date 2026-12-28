<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('users', 'phone')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('phone', 30)->nullable()->unique()->after('email');
                $table->string('first_name', 100)->nullable()->after('name');
                $table->string('last_name', 100)->nullable()->after('first_name');
                $table->date('date_of_birth')->nullable();
                $table->string('sex', 20)->nullable();
                $table->string('city', 100)->nullable();
                $table->timestamp('consent_at')->nullable();
            });
        }

        if (! Schema::hasColumn('prescriptions', 'patient_id')) {
            Schema::table('prescriptions', function (Blueprint $table) {
                $table->foreignId('patient_id')->nullable()->after('user_id')->constrained('users')->nullOnDelete();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('prescriptions', 'patient_id')) {
            Schema::table('prescriptions', function (Blueprint $table) {
                $table->dropConstrainedForeignId('patient_id');
            });
        }

        if (Schema::hasColumn('users', 'phone')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn(['phone', 'first_name', 'last_name', 'date_of_birth', 'sex', 'city', 'consent_at']);
            });
        }
    }
};