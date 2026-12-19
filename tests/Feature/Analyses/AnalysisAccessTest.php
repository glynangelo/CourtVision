<?php

namespace Tests\Feature\Analyses;

use App\Models\Analysis;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AnalysisAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_from_every_analysis_route(): void
    {
        $analysis = Analysis::factory()->create();

        $requests = [
            ['get', route('analyses')],
            ['get', route('analyses.create')],
            ['post', route('analyses.store')],
            ['get', route('analyses.show', $analysis)],
            ['get', route('analyses.edit', $analysis)],
            ['patch', route('analyses.update', $analysis)],
            ['delete', route('analyses.destroy', $analysis)],
        ];

        foreach ($requests as [$method, $url]) {
            $this->{$method}($url)->assertRedirect(route('login'));
        }

        $this->assertDatabaseHas('analyses', ['id' => $analysis->id]);
    }

    public function test_unverified_users_are_redirected_to_email_verification(): void
    {
        $user = User::factory()->unverified()->create();

        $this->actingAs($user)
            ->get(route('analyses'))
            ->assertRedirect(route('verification.notice'));

        $this->actingAs($user)
            ->post(route('analyses.store'), [
                'title' => 'Unverified attempt',
                'category' => 'Game Analysis',
                'body' => str_repeat('word ', 10),
            ])
            ->assertRedirect(route('verification.notice'));

        $this->assertDatabaseCount('analyses', 0);
    }

    public function test_user_can_view_edit_update_and_delete_their_own_analysis(): void
    {
        $owner = User::factory()->create();
        $analysis = Analysis::factory()->for($owner)->create(['title' => 'Original title']);

        $this->actingAs($owner)
            ->get(route('analyses.show', $analysis))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('analyses/show')
                ->where('analysis.id', $analysis->id)
                ->where('analysis.title', 'Original title')
            );

        $this->actingAs($owner)
            ->get(route('analyses.edit', $analysis))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('analyses/edit')
                ->where('analysis.id', $analysis->id)
            );

        $this->actingAs($owner)
            ->patch(route('analyses.update', $analysis), [
                'title' => 'Updated title',
                'category' => 'Team Analysis',
                'body' => str_repeat('analysis ', 10),
            ])
            ->assertRedirect(route('analyses.show', $analysis));

        $this->assertDatabaseHas('analyses', [
            'id' => $analysis->id,
            'title' => 'Updated title',
            'category' => 'Team Analysis',
        ]);

        $this->actingAs($owner)
            ->delete(route('analyses.destroy', $analysis))
            ->assertRedirect(route('analyses'));

        $this->assertDatabaseMissing('analyses', ['id' => $analysis->id]);
    }

    public function test_another_user_cannot_view_edit_update_or_delete_an_analysis(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $analysis = Analysis::factory()->for($owner)->create(['title' => 'Private owner work']);

        $this->actingAs($other)
            ->get(route('analyses.show', $analysis))
            ->assertForbidden();

        $this->actingAs($other)
            ->get(route('analyses.edit', $analysis))
            ->assertForbidden();

        $this->actingAs($other)
            ->patch(route('analyses.update', $analysis), [
                'title' => 'Hijacked title',
                'category' => 'Other',
                'body' => str_repeat('hijack ', 10),
            ])
            ->assertForbidden();

        $this->assertDatabaseHas('analyses', [
            'id' => $analysis->id,
            'title' => 'Private owner work',
        ]);

        $this->actingAs($other)
            ->delete(route('analyses.destroy', $analysis))
            ->assertForbidden();

        $this->assertDatabaseHas('analyses', ['id' => $analysis->id]);
    }

    public function test_index_only_lists_the_authenticated_users_analyses(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();

        Analysis::factory()->for($owner)->create(['title' => 'Owner analysis']);
        Analysis::factory()->for($other)->create(['title' => 'Other analysis']);

        $this->actingAs($owner)
            ->get(route('analyses'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('analyses/index')
                ->has('analyses.data', 1)
                ->where('analyses.data.0.title', 'Owner analysis')
                ->where('stats.total', 1)
            );
    }

    public function test_store_always_uses_the_authenticated_user_id(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();

        $this->actingAs($owner)
            ->post(route('analyses.store'), [
                'user_id' => $other->id,
                'title' => 'Owned by submitter',
                'category' => 'Player Analysis',
                'body' => str_repeat('real analysis ', 10),
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('analyses', [
            'title' => 'Owned by submitter',
            'user_id' => $owner->id,
        ]);

        $this->assertDatabaseMissing('analyses', ['user_id' => $other->id]);
    }
}
