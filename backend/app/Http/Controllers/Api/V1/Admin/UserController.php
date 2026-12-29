<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    private function scopePatients($query)
    {
        return $query->whereHas('roles', fn ($r) => $r->where('name', 'patient'));
    }

    private function scopePros($query)
    {
        return $query->whereDoesntHave('roles', fn ($r) => $r->where('name', 'patient'));
    }

    public function index(Request $request): JsonResponse
    {
        $type = (string) $request->query('type', 'pro'); // pro | patient | all

        $q = User::with(['roles', 'facility'])->orderByDesc('created_at');

        if ($type === 'patient') {
            $this->scopePatients($q);
        } elseif ($type === 'pro') {
            $this->scopePros($q);
        }

        if ($request->filled('status')) {
            $status = $request->string('status');
            if ($status === 'pending') { $q->where('is_active', false); }
            if ($status === 'active') { $q->where('is_active', true); }
        }

        if ($request->filled('role')) {
            $role = $request->string('role');
            $q->whereHas('roles', fn ($r) => $r->where('name', $role));
        }

        if ($request->filled('q')) {
            $kw = trim((string) $request->string('q'));
            $q->where(function ($sub) use ($kw) {
                $sub->where('name', 'like', "%$kw%")
                    ->orWhere('email', 'like', "%$kw%")
                    ->orWhere('phone', 'like', "%$kw%")
                    ->orWhere('city', 'like', "%$kw%");
            });
        }

        $paginator = $q->paginate(50)->through(function (User $u) {
            return [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'phone' => $u->phone,
                'city' => $u->city,
                'sex' => $u->sex,
                'date_of_birth' => $u->date_of_birth ? substr((string) $u->date_of_birth, 0, 10) : null,
                'roles' => $u->getRoleNames()->values(),
                'is_active' => (bool) $u->is_active,
                'verified_at' => optional($u->verified_at)->toIso8601String(),
                'last_login_at' => optional($u->last_login_at)->toIso8601String(),
                'created_at' => optional($u->created_at)->toIso8601String(),
                'facility' => $u->facility ? [
                    'id' => $u->facility->id,
                    'name' => $u->facility->name,
                    'type' => $u->facility->type,
                    'is_verified' => (bool) $u->facility->is_verified,
                ] : null,
            ];
        });

        $today = now()->toDateString();

        $stats = [
            'total' => User::count(),
            'active' => User::where('is_active', true)->count(),
            'pending' => User::where('is_active', false)->count(),
            'today' => User::whereDate('last_login_at', $today)->count(),

            'pros_total' => $this->scopePros(User::query())->count(),
            'pros_active' => $this->scopePros(User::where('is_active', true))->count(),
            'pros_pending' => $this->scopePros(User::where('is_active', false))->count(),
            'pros_today' => $this->scopePros(User::whereDate('last_login_at', $today))->count(),

            'patients_total' => $this->scopePatients(User::query())->count(),
            'patients_active' => $this->scopePatients(User::where('is_active', true))->count(),
            'patients_pending' => $this->scopePatients(User::where('is_active', false))->count(),
            'patients_today' => $this->scopePatients(User::whereDate('last_login_at', $today))->count(),
        ];

        $response = $paginator->toArray();
        $response['stats'] = $stats;

        return response()->json($response);
    }

    public function verify(Request $request, int $id): JsonResponse
    {
        $user = User::with('facility')->findOrFail($id);
        $user->is_active = true;
        $user->verified_at = now();
        $user->save();

        if ($user->facility && ! $user->facility->is_verified) {
            $user->facility->is_verified = true;
            $user->facility->save();
        }

        AuditLog::record('admin.user_verified', $user, ['by' => $request->user()->id]);

        return response()->json([
            'message' => 'Compte validé et activé.',
            'user' => ['id' => $user->id, 'is_active' => true],
        ]);
    }

    public function toggle(Request $request, int $id): JsonResponse
    {
        $user = User::findOrFail($id);
        $user->is_active = ! $user->is_active;
        $user->save();

        AuditLog::record('admin.user_toggled', $user, ['is_active' => $user->is_active, 'by' => $request->user()->id]);

        return response()->json([
            'message' => $user->is_active ? 'Compte activé.' : 'Compte désactivé.',
            'is_active' => $user->is_active,
        ]);
    }
}