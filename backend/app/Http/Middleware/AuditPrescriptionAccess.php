<?php

namespace App\Http\Middleware;

use App\Models\AuditLog;
use App\Models\Prescription;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AuditPrescriptionAccess
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        $id = $request->route()?->parameter('id');
        if ($id && is_numeric($id)) {
            $prescription = Prescription::withoutGlobalScopes()->find($id);
            if ($prescription) {
                $action = match (true) {
                    $request->isMethod('get') && str_ends_with($request->path(), '/pdf') => 'prescription.pdf_downloaded_pro',
                    $request->isMethod('get') => 'prescription.viewed_pro',
                    $request->isMethod('post') && str_ends_with($request->path(), '/cancel') => 'prescription.cancelled_pro',
                    default => 'prescription.accessed_pro',
                };
                AuditLog::record($action, $prescription, ['status' => $response->getStatusCode()]);
            }
        }

        return $response;
    }
}