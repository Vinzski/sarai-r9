<?php

use Illuminate\Support\Facades\File;

// site:export empties its --out folder first. Every folder these tests use is under
// storage/framework/testing (git-ignored), and the "refuses" tests point Laravel at a
// throwaway project there, so a broken guard can never touch the real project.

beforeEach(function () {
    $this->withoutVite();
    $this->scratch = storage_path('framework/testing/site-export');
    File::deleteDirectory($this->scratch);
});

afterEach(function () {
    File::deleteDirectory($this->scratch);
});

it('writes both pages, the images and the icons as static files', function () {
    $out = "{$this->scratch}/dist";

    $this->artisan('site:export', ['--url' => 'https://sarai.example.org/', '--out' => $out])
        ->assertSuccessful();

    expect(File::get("{$out}/index.html"))
        ->toContain('<title inertia>SARAI</title>')
        ->toContain('<link rel="canonical" href="https://sarai.example.org">')
        ->toContain('const Ziggy=')
        ->and(File::get("{$out}/hubs.html"))
        ->toContain('<title inertia>Hub map — SARAI</title>')
        ->toContain('<link rel="canonical" href="https://sarai.example.org/hubs">')
        ->toContain('const Ziggy=');

    expect("{$out}/favicon.png")->toBeFile()
        ->and("{$out}/images/logos/uplb.png")->toBeFile()
        ->and("{$out}/index.php")->not->toBeFile()
        ->and("{$out}/.htaccess")->not->toBeFile()
        ->and("{$out}/hot")->not->toBeFile();

    // Running it again over its own earlier export is allowed.
    $this->artisan('site:export', ['--url' => 'https://sarai.example.org', '--out' => $out])
        ->assertSuccessful();
});

it('refuses an address that is not a full web address', function (string $url) {
    $out = "{$this->scratch}/dist";

    $this->artisan('site:export', ['--url' => $url, '--out' => $out])
        ->expectsOutputToContain('Not a full web address')
        ->assertFailed();

    expect($out)->not->toBeDirectory();
})->with(['no scheme' => 'sarai.example.org', 'not the web' => 'ftp://sarai.example.org']);

it('refuses to empty the project, public/, a folder above them or one inside public/', function (string $out) {
    $project = "{$this->scratch}/parent/project";
    File::ensureDirectoryExists("{$project}/public");
    File::put("{$project}/public/keep.txt", 'keep');
    $this->app->setBasePath($project);

    // Stop here, before the command runs, if Laravel is not looking at the throwaway project.
    expect(str_replace('\\', '/', public_path()))->toBe(str_replace('\\', '/', "{$project}/public"));

    $this->artisan('site:export', ['--url' => 'https://sarai.example.org', '--out' => $out])
        ->expectsOutputToContain('Refusing to empty')
        ->assertFailed();

    expect("{$project}/public/keep.txt")->toBeFile();
})->with([
    'the project' => '.',
    'the project, spelled another way' => 'public/..',
    'public/' => 'public',
    'inside public/' => 'public/dist',
    'inside public/, spelled another way' => 'dist/../public/dist',
    'the folder above' => '..',
]);

it('refuses to empty a folder that holds other files', function () {
    $out = "{$this->scratch}/notes";
    File::ensureDirectoryExists($out);
    File::put("{$out}/notes.txt", 'mine');

    $this->artisan('site:export', ['--url' => 'https://sarai.example.org', '--out' => $out])
        ->expectsOutputToContain('Refusing to empty')
        ->assertFailed();

    expect("{$out}/notes.txt")->toBeFile();
});
