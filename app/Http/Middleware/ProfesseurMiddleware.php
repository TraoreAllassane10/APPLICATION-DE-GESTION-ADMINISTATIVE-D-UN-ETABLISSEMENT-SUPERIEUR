<?php

namespace App\Http\Middleware;

use App\Enums\RoleUser;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ProfesseurMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user || !$user->hasRole(RoleUser::PROFESSEUR->value)) {
            abort(403, 'Vous n\'êtes pas authoriser à acceder à cette page. Contactez l\'administrateur.');
        }

        // Compte Professeur sans fiche professeur (ancien compte orphelin) : accès refusé plutôt qu'une erreur 500
        if (! $user->professeur()->exists()) {
            abort(403, 'Aucune fiche professeur n\'est associée à votre compte. Contactez l\'administration.');
        }

        return $next($request);
    }
}
