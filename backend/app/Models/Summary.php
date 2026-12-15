<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\SummaryFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Summary extends Model
{
    /** @use HasFactory<SummaryFactory> */
    use HasFactory;

    /**
     * Attributs assignables en masse.
     *
     * @var list<string>
     */
    protected $fillable = [
        'title',
        'summary',
        'keywords',
        'original_text',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'keywords' => 'array',
        ];
    }

    /**
     * Utilisateur propriétaire du résumé.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
