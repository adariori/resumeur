<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreSummaryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        $min = (int) config('ai.limits.min_chars');
        $max = (int) config('ai.limits.max_chars');

        return [
            'text' => ['required', 'string', "min:{$min}", "max:{$max}"],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'text.required' => 'Le texte à résumer est obligatoire.',
            'text.string' => 'Le texte doit être une chaîne de caractères.',
            'text.min' => 'Le texte doit contenir au moins :min caractères.',
            'text.max' => 'Le texte ne peut pas dépasser :max caractères.',
        ];
    }
}
