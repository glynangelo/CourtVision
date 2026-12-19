<?php

namespace App\Http\Controllers;

use App\Http\Requests\Analyses\StoreAnalysisRequest;
use App\Http\Requests\Analyses\UpdateAnalysisRequest;
use App\Models\Analysis;
use App\Models\User;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AnalysisController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request): Response
    {
        $user = $request->user();

        if (! $user instanceof User) {
            abort(401);
        }

        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', Rule::in(Analysis::CATEGORIES)],
            'sort' => ['nullable', 'string', Rule::in(['newest', 'oldest', 'title'])],
        ]);

        $query = is_string($filters['q'] ?? null) ? trim($filters['q']) : '';
        $category = is_string($filters['category'] ?? null) ? $filters['category'] : null;
        $sort = is_string($filters['sort'] ?? null) ? $filters['sort'] : 'newest';

        $analyses = $user->analyses()
            ->when($query !== '', function ($builder) use ($query): void {
                $like = '%'.mb_strtolower($query).'%';

                $builder->where(function ($builder) use ($like): void {
                    $builder->whereRaw('LOWER(title) LIKE ?', [$like])
                        ->orWhereRaw('LOWER(body) LIKE ?', [$like]);
                });
            })
            ->when($category !== null, fn ($builder) => $builder->where('category', $category))
            ->when($sort === 'oldest', fn ($builder) => $builder->oldest())
            ->when($sort === 'title', fn ($builder) => $builder->orderBy('title'))
            ->when($sort === 'newest', fn ($builder) => $builder->latest())
            ->paginate(9)
            ->withQueryString();

        return Inertia::render('analyses/index', [
            'analyses' => $analyses,
            'filters' => [
                'q' => $query,
                'category' => $category,
                'sort' => $sort,
            ],
            'categories' => Analysis::CATEGORIES,
            'stats' => [
                'total' => $user->analyses()->count(),
                'categories' => $user->analyses()->distinct()->count('category'),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('analyses/create', [
            'categories' => Analysis::CATEGORIES,
        ]);
    }

    public function store(StoreAnalysisRequest $request): RedirectResponse
    {
        $user = $request->user();

        if (! $user instanceof User) {
            abort(401);
        }

        $analysis = $user->analyses()->create($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Analysis created.',
        ]);

        return to_route('analyses.show', $analysis);
    }

    public function show(Analysis $analysis): Response
    {
        $this->authorize('view', $analysis);

        return Inertia::render('analyses/show', [
            'analysis' => $analysis,
            'categories' => Analysis::CATEGORIES,
        ]);
    }

    public function edit(Analysis $analysis): Response
    {
        $this->authorize('update', $analysis);

        return Inertia::render('analyses/edit', [
            'analysis' => $analysis,
            'categories' => Analysis::CATEGORIES,
        ]);
    }

    public function update(UpdateAnalysisRequest $request, Analysis $analysis): RedirectResponse
    {
        $this->authorize('update', $analysis);

        $analysis->update($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Analysis updated.',
        ]);

        return to_route('analyses.show', $analysis);
    }

    public function destroy(Analysis $analysis): RedirectResponse
    {
        $this->authorize('delete', $analysis);

        $analysis->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Analysis deleted.',
        ]);

        return to_route('analyses');
    }
}
