<?php

namespace App\Modules\Utilisateur\Controllers;

use App\Enums\RoleUser;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Utilisateur\Requests\CreateUserRequest;
use App\Modules\Utilisateur\Services\UserService;
use Exception;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class UserController extends Controller
{
    public function __construct(
        protected UserService $userService
    ) {}

    public function index()
    {
        return Inertia::render('utilisateur/Index', [
            "utilisateurs" => $this->userService->getAllUtilisateurs(),
            "roles" => RoleUser::cases()
        ]);
    }

    public function store(CreateUserRequest $request)
    {
        try {
            $this->userService->createUtilisateur($request->validated());

            return back()->with('success', 'Utilisateur créé avec succès.');
        } catch (Exception $e) {
            Log::error("Erreur lors de la création d'un utilisateur", ['erreur' => $e->getMessage()]);
            throw $e;
        }
    }

    public function delete(User $utilisateur)
    {
        try {
            $this->userService->deleteUtilisateur($utilisateur, Auth::user());

            return back()->with('success', 'Utilisateur supprimé.');
        } catch (ValidationException $e) {
            throw $e;
        } catch (Exception $e) {
            Log::error("Erreur lors de la suppression d'un utilisateur", ['erreur' => $e->getMessage()]);
            throw $e;
        }
    }
}
