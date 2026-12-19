<?php

namespace App\Policies;

use App\Models\Analysis;
use App\Models\User;

class AnalysisPolicy
{
    /**
     * Determine whether the user can view any analyses.
     */
    public function viewAny(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can view the analysis.
     */
    public function view(User $user, Analysis $analysis): bool
    {
        return $user->id === $analysis->user_id;
    }

    /**
     * Determine whether the user can create analyses.
     */
    public function create(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can update the analysis.
     */
    public function update(User $user, Analysis $analysis): bool
    {
        return $user->id === $analysis->user_id;
    }

    /**
     * Determine whether the user can delete the analysis.
     */
    public function delete(User $user, Analysis $analysis): bool
    {
        return $user->id === $analysis->user_id;
    }
}
