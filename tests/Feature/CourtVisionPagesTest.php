<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class CourtVisionPagesTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array<string, array{0: string, 1: string}>
     */
    public static function publicNarrativePages(): array
    {
        return [
            'introduction' => ['home', 'nba/intro'],
            'teams' => ['teams', 'nba/teams'],
            'players' => ['players', 'nba/players'],
            'games' => ['games', 'nba/games'],
            'conclusion' => ['conclusion', 'nba/conclusion'],
        ];
    }

    #[DataProvider('publicNarrativePages')]
    public function test_guests_can_view_public_narrative_pages(string $routeName, string $component): void
    {
        $response = $this->get(route($routeName));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component($component)
            ->where('name', config('app.name'))
        );
    }

    #[DataProvider('publicNarrativePages')]
    public function test_authenticated_users_can_view_public_narrative_pages(string $routeName, string $component): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->get(route($routeName));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page->component($component));
    }

    public function test_guests_are_redirected_from_analyses_to_login(): void
    {
        $response = $this->get(route('analyses'));

        $response->assertRedirect(route('login'));
    }

    public function test_unverified_users_are_redirected_from_analyses_to_email_verification(): void
    {
        $user = User::factory()->unverified()->create();

        $response = $this->actingAs($user)->get(route('analyses'));

        $response->assertRedirect(route('verification.notice'));
    }

    public function test_verified_users_can_visit_analyses(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->get(route('analyses'));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page->component('analyses/index'));
    }
}
