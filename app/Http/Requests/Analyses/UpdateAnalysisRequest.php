<?php

namespace App\Http\Requests\Analyses;

use App\Models\Analysis;

class UpdateAnalysisRequest extends StoreAnalysisRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $analysis = $this->route('analysis');

        if (! $analysis instanceof Analysis) {
            return false;
        }

        return $this->user()?->can('update', $analysis) ?? false;
    }
}
