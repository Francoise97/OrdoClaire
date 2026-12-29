<?php

use App\Http\Controllers\Api\V1\Admin\AudioSegmentController as AdminAudioSegmentController;
use App\Http\Controllers\Api\V1\Admin\AuditLogController as AdminAuditLogController;
use App\Http\Controllers\Api\V1\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\V1\Admin\PrescriptionController as AdminPrescriptionController;
use App\Http\Controllers\Api\V1\Admin\PreviewController;
use App\Http\Controllers\Api\V1\Admin\FacilityController as AdminFacilityController;
use App\Http\Controllers\Api\V1\Admin\MedicationController as AdminMedicationController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\MedicationController;
use App\Http\Controllers\Api\V1\PatientPrescriptionController;
use App\Http\Controllers\Api\V1\ProfileController;
use App\Http\Controllers\Api\V1\PasswordResetController;
use App\Http\Controllers\Api\V1\FacilityStampController;
use App\Http\Controllers\Api\V1\PharmacyController;
use App\Http\Controllers\Api\V1\PrescriptionController;
use App\Http\Controllers\Api\V1\TeamController;
use App\Http\Controllers\Api\V1\PatientAuthController;
use App\Http\Controllers\Api\V1\PatientAccountController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // --- Routes publiques d'authentification (RG9 : rate limiting) ---
    Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:5,1');
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:login');
    Route::post('/auth/forgot-password', [PasswordResetController::class, 'forgot'])->middleware('throttle:5,1');
    Route::post('/auth/reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:5,1');
    Route::post('/auth/patient/register', [PatientAuthController::class, 'register'])->middleware('throttle:5,1');
    Route::post('/auth/patient/login', [PatientAuthController::class, 'login'])->middleware('throttle:login');

    // --- Routes publiques Patient (F-U1..F-U4, RG4, RG5, RG10, RG11) ---
    Route::prefix('o/{token}')->middleware('throttle:api')->group(function () {
        Route::get('/', [PatientPrescriptionController::class, 'show']);
        Route::post('/intakes', [PatientPrescriptionController::class, 'recordIntake']);
    });

    // --- Routes authentifiées (Sanctum SPA) ---
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::put('/auth/profile', [ProfileController::class, 'update']);
        Route::post('/auth/password', [ProfileController::class, 'updatePassword']);

        Route::middleware('role:responsable|praticien|admin')->prefix('pharmacy')->group(function () {
            Route::get('/prescriptions/{token}', [PharmacyController::class, 'show']);
            Route::post('/prescriptions/{token}/dispense', [PharmacyController::class, 'dispense']);
        });

        Route::middleware('role:patient')->prefix('patient')->group(function () {
            Route::get('/prescriptions', [PatientAccountController::class, 'index']);
            Route::post('/prescriptions/claim', [PatientAccountController::class, 'claim']);
        });

        // --- Espace Admin (F-A1, F-A2, F-A3) ---
        Route::prefix('admin')->middleware('role:admin')->group(function () {
            Route::get('/facilities', [AdminFacilityController::class, 'index']);
            Route::post('/facilities/{id}/verify', [AdminFacilityController::class, 'verify']);
            Route::post('/facilities/{id}/suspend', [AdminFacilityController::class, 'suspend']);
            Route::post('/facilities/{id}/stamp', [FacilityStampController::class, 'uploadAdmin']);

            Route::get('/medications', [AdminMedicationController::class, 'index']);
            Route::post('/medications', [AdminMedicationController::class, 'store']);
            Route::put('/medications/{id}', [AdminMedicationController::class, 'update']);
            Route::delete('/medications/{id}', [AdminMedicationController::class, 'destroy']);

            Route::get('/audio-segments', [AdminAudioSegmentController::class, 'index']);
            Route::get('/prescriptions', [AdminPrescriptionController::class, 'index']);
            Route::get('/audit-logs', [AdminAuditLogController::class, 'index']);
            Route::get('/users', [AdminUserController::class, 'index']);
            Route::post('/users/{id}/verify', [AdminUserController::class, 'verify']);
            Route::post('/users/{id}/toggle', [AdminUserController::class, 'toggle']);
            Route::get('/preview-prescriptions', [PreviewController::class, 'tokens']);
            Route::post('/audio-segments/{id}', [AdminAudioSegmentController::class, 'upload']);
        });

        // --- Espace Établissement vérifié (RG2 + RG3 Global Scope) ---
        Route::middleware(['role:responsable|praticien', 'facility.verified'])->group(function () {
            Route::post('/facilities/stamp', [FacilityStampController::class, 'uploadSelf']);
            Route::get('/medications', [MedicationController::class, 'index']);
            Route::get('/dashboard', DashboardController::class);

            Route::get('/prescriptions', [PrescriptionController::class, 'index']);
            Route::post('/prescriptions', [PrescriptionController::class, 'store']);
            Route::get('/prescriptions/{id}', [PrescriptionController::class, 'show'])->middleware('audit.prescription');
            Route::post('/prescriptions/{id}/cancel', [PrescriptionController::class, 'cancel'])->middleware('audit.prescription');
            Route::get('/prescriptions/{id}/pdf', [PrescriptionController::class, 'pdf'])->middleware('audit.prescription');

            // Gestion d'équipe réservée au Responsable (F-R1)
            Route::middleware('role:responsable')->group(function () {
                Route::get('/team', [TeamController::class, 'index']);
                Route::post('/team', [TeamController::class, 'store']);
                Route::put('/team/{id}', [TeamController::class, 'update']);
                Route::delete('/team/{id}', [TeamController::class, 'destroy']);
            });
        });
    });
});
