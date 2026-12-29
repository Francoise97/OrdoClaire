<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $q = User::with(['roles', 'facility'])
            ->orderByDesc('created_at');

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
                    ->orWhere('phone', 'like', "%$kw%");
            });
        }

        $paginator = $q->paginate(50)->through(function (User $u) {
            return [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'phone' => $u->phone,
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

        $response = $paginator->toArray();
        $response['stats'] = [
            'total' => User::count(),
            'pending' => User::where('is_active', false)->count(),
            'active' => User::where('is_active', true)->count(),
            'today' => User::whereDate('last_login_at', now()->toDateString())->count(),
        ];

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