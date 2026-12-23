<?php

use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
});

it('renders the landing page', function () {
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Home')
            ->where('meta.title', 'Smarter farming in Zamboanga Peninsula')
            ->has('meta.description'));
});

it('renders the hub map page', function () {
    $this->get(route('hubs'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Hubs/Index')
            ->where('meta.title', 'SARAI Hub map')
            ->has('meta.description'));
});

it("prints each page's tab title, description and Open Graph tags for crawlers", function (string $route, string $tab, string $title) {
    $full = e("{$title} — SARAI Region IX");

    $this->get(route($route))
        ->assertSee('<title inertia>'.e($tab).'</title>', false)
        ->assertSee('<meta name="description" content="', false)
        ->assertSee("<meta property=\"og:title\" content=\"{$full}\">", false)
        ->assertSee('<meta property="og:url" content="'.route($route).'">', false);
})->with([
    'landing page' => ['home', 'SARAI', 'Smarter farming in Zamboanga Peninsula'],
    'hub map' => ['hubs', 'Hub map — SARAI', 'SARAI Hub map'],
]);

it('renders without a database', function () {
    // Point the default connection at a file that doesn't exist: any query would throw.
    config(['database.connections.sqlite.database' => storage_path('framework/testing/no-such-database.sqlite')]);
    DB::purge('sqlite');

    $this->get(route('home'))->assertOk();
    $this->get(route('hubs'))->assertOk();
});
