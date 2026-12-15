<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Summary;
use App\Models\User;

class SummaryPolicy
{
    /**
     * Autorise la consultation d'un résumé uniquement à son propriétaire.
     */
    public function view(User $user, Summary $summary): bool
    {
        return $user->id === $summary->user_id;
    }

    /**
     * Autorise la suppression d'un résumé uniquement à son propriétaire.
     */
    public function delete(User $user, Summary $summary): bool
    {
        return $user->id === $summary->user_id;
    }
}
