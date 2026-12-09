<?php

namespace App\Http\Middleware;

use App\Enums\RoleUser;
use App\Modules\AnneeAcademique\Services\AnneeAcademiqueService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Exige une année de travail pour l'utilisateur connecté (B16).
 *
 * Toutes les listes et statistiques sont filtrées sur l'année de travail : sans année
 * (installation vierge, toutes les années supprimées), les pages planteraient.
 * - l'Administrateur est redirigé vers la gestion des années pour en créer une ;
 * - les autres rôles reçoivent une erreur 409 explicite.
 */
class EnsureAnneeActive
{
    /**
     * Routes utilisables sans année de travail : gestion des années, configuration, notifications.
     */
    private const ROUTES_SANS_ANNEE = [
        'annee',
        'annee.*',
        'edit.anneeActive',
        'notifications',
        'notifications.*',
    ];

    public function __construct(protected AnneeAcademiqueService $anneeAcademiqueService) {}

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || $request->routeIs(...self::ROUTES_SANS_ANNEE)) {
            return $next($request);
        }

        if ($this->anneeAcademiqueService->getAnneeActive()) {
            return $next($request);
        }

        // Requête axios (JSON hors Inertia) : pas de redirection, une vraie erreur HTTP
        $requeteJson = $request->expectsJson() && ! $request->header('X-Inertia');

        if ($user->hasRole(RoleUser::ADMINISTRATEUR->value) && ! $requeteJson) {
            return redirect()->route('annee')
                ->with('error', 'Aucune année académique : créez-en une pour commencer.');
        }

        abort(409, "Aucune année académique n'est configurée : contactez l'administrateur.");
    }
}
