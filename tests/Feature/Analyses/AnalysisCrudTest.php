<?php

namespace Tests\Feature\Analyses;

use App\Models\Analysis;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AnalysisCrudTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array{title: string, category: string, body: string}
     */
    private function validPayload(array $overrides = []): array
    {
        return [
            'title' => 'Lakers pick-and-roll review',
            'category' => 'Game Analysis',
            'body' => str_repeat('Detailed basketball observation. ', 4),
            ...$overrides,
        ];
    }

    public function test_create_and_edit_pages_render_with_categories(): void
    {
        $user = User::factory()->create();
        $analysis = Analysis::factory()->for($user)->create();

        $this->actingAs($user)
            ->get(route('analyses.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('analyses/create')
                ->where('categories', Analysis::CATEGORIES)
            );

        $this->actingAs($user)
            ->get(route('analyses.edit', $analysis))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('analyses/edit')
                ->where('categories', Analysis::CATEGORIES)
                ->where('analysis.id', $analysis->id)
            );
    }

    public function test_user_can_create_an_analysis_and_is_redirected_to_it(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post(route('analyses.store'), $this->validPayload());

        $analysis = Analysis::query()->firstOrFail();

        $response->assertRedirect(route('analyses.show', $analysis));
        $this->assertDatabaseHas('analyses', [
            'id' => $analysis->id,
            'user_id' => $user->id,
            'title' => 'Lakers pick-and-roll review',
            'category' => 'Game Analysis',
        ]);
    }

    public function test_analysis_validation_rejects_missing_and_invalid_fields(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->from(route('analyses.create'))
            ->post(route('analyses.store'), [
                'title' => '',
                'category' => 'Not a category',
                'body' => 'Too short',
            ])
            ->assertRedirect(route('analyses.create'))
            ->assertSessionHasErrors(['title', 'category', 'body']);

        $this->assertDatabaseCount('analyses', 0);
    }

    public function test_update_validation_rejects_invalid_input_without_changing_the_record(): void
    {
        $user = User::factory()->create();
        $analysis = Analysis::factory()->for($user)->create(['title' => 'Keep me']);

        $this->actingAs($user)
            ->from(route('analyses.edit', $analysis))
            ->patch(route('analyses.update', $analysis), [
                'title' => str_repeat('x', 121),
                'category' => 'Invalid',
                'body' => 'short',
            ])
            ->assertRedirect(route('analyses.edit', $analysis))
            ->assertSessionHasErrors(['title', 'category', 'body']);

        $this->assertDatabaseHas('analyses', [
            'id' => $analysis->id,
            'title' => 'Keep me',
        ]);
    }

    public function test_index_paginates_nine_analyses_per_page(): void
    {
        $user = User::factory()->create();

        Analysis::factory()->count(12)->for($user)->create();

        $this->actingAs($user)
            ->get(route('analyses'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('analyses.data', 9)
                ->where('analyses.total', 12)
                ->where('analyses.last_page', 2)
                ->where('analyses.current_page', 1)
            );

        $this->actingAs($user)
            ->get(route('analyses', ['page' => 2]))
            ->assertInertia(fn (Assert $page) => $page
                ->has('analyses.data', 3)
                ->where('analyses.current_page', 2)
            );
    }

    public function test_index_supports_search_category_filter_and_sort(): void
    {
        $user = User::factory()->create();

        $older = Analysis::factory()->for($user)->create([
            'title' => 'Alpha Lakers breakdown',
            'category' => 'Team Analysis',
            'body' => 'Spacing and transition defense.',
            'created_at' => now()->subDays(3),
        ]);

        $newer = Analysis::factory()->for($user)->create([
            'title' => 'Zeta pick and roll notes',
            'category' => 'Game Analysis',
            'body' => 'A closer look at the lakers pick and roll coverage.',
            'created_at' => now()->subDay(),
        ]);

        $this->actingAs($user)
            ->get(route('analyses', ['q' => 'LAKERS']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('analyses.data', 2)
            );

        $this->actingAs($user)
            ->get(route('analyses', ['q' => 'pick and roll']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('analyses.data', 1)
                ->where('analyses.data.0.id', $newer->id)
            );

        $this->actingAs($user)
            ->get(route('analyses', ['category' => 'Team Analysis']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('analyses.data', 1)
                ->where('analyses.data.0.id', $older->id)
            );

        $this->actingAs($user)
            ->get(route('analyses', ['sort' => 'oldest']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('analyses.data.0.id', $older->id)
            );

        $this->actingAs($user)
            ->get(route('analyses', ['sort' => 'title']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('analyses.data.0.id', $older->id)
            );

        $this->actingAs($user)
            ->get(route('analyses'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('analyses.data.0.id', $newer->id)
            );
    }

    public function test_index_stats_reflect_only_the_users_records(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();

        Analysis::factory()->for($user)->create(['category' => 'Team Analysis']);
        Analysis::factory()->for($user)->create(['category' => 'Game Analysis']);
        Analysis::factory()->for($other)->create(['category' => 'Other']);

        $this->actingAs($user)
            ->get(route('analyses'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('stats.total', 2)
                ->where('stats.categories', 2)
            );
    }

    public function test_show_page_renders_the_analysis(): void
    {
        $user = User::factory()->create();
        $analysis = Analysis::factory()->for($user)->create([
            'title' => 'Show page analysis',
            'category' => 'Player Analysis',
        ]);

        $this->actingAs($user)
            ->get(route('analyses.show', $analysis))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('analyses/show')
                ->where('analysis.id', $analysis->id)
                ->where('analysis.title', 'Show page analysis')
                ->where('analysis.category', 'Player Analysis')
            );
    }
}
