<?php

namespace App\Modules\Utilisateur\Requests;

use App\Enums\RoleUser;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CreateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Pas de règle de longueur sur le mot de passe (décision du propriétaire).
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique(User::class)],
            'password' => ['required', 'string', 'max:255'],
            'role' => ['required', Rule::enum(RoleUser::class)],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Le nom complet est obligatoire.',
            'name.max' => 'Le nom complet ne doit pas dépasser 255 caractères.',
            'email.required' => "L'adresse email est obligatoire.",
            'email.email' => "L'adresse email n'est pas valide.",
            'email.max' => "L'adresse email ne doit pas dépasser 255 caractères.",
            'email.unique' => 'Cette adresse email est déjà utilisée.',
            'password.required' => 'Le mot de passe est obligatoire.',
            'password.max' => 'Le mot de passe ne doit pas dépasser 255 caractères.',
            'role.required' => 'Le rôle est obligatoire.',
            'role.enum' => 'Le rôle sélectionné est invalide.',
        ];
    }
}
