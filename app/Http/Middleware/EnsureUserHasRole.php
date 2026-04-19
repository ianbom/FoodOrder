<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $userRole = (string) $request->user()?->role;

        if (blank($userRole) || (! empty($roles) && ! in_array($userRole, $roles, true))) {
            throw new HttpException(403, 'Anda tidak memiliki akses ke halaman ini.');
        }

        return $next($request);
    }
}
