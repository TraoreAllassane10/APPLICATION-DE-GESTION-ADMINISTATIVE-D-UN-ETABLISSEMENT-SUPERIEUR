<?php

namespace App\Modules\Filiere\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CreateFiliereRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            "nom" => ["required", "string", "max:255"],
        ];
    }

    public function messages(): array
    {
        return [
            "nom.required" => "Le nom de la filière est requis.",
            "nom.string" => "Le nom de la filière doit être un texte.",
            "nom.max" => "Le nom de la filière ne doit pas dépasser 255 caractères.",
        ];
    }
}
