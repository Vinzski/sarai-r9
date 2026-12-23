<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Vite;
use Tighten\Ziggy\BladeRouteGenerator;

/**
 * Writes the whole site as static files for a static host (Netlify: see
 * netlify.toml). Laravel renders each page once, exactly as it would for a
 * visitor; the host then serves the files and no PHP runs on the live site.
 */
class ExportSite extends Command
{
    protected $signature = 'site:export
        {--url= : The address the site is served from, e.g. https://sarai-r9.netlify.app (default: APP_URL)}
        {--out=dist : The folder to write the site to; it is emptied first}';

    protected $description = 'Write the site as static files (pages, built assets, images) for a static host';

    /** Each page's route and the file it becomes. netlify.toml serves /hubs from hubs.html. */
    private const PAGES = [
        'home' => 'index.html',
        'hubs' => 'hubs.html',
    ];

    /** Laravel's own files in public/: a static host must never serve them. */
    private const SKIP = ['index.php', '.htaccess', 'hot', 'storage'];

    public function handle(Filesystem $files, Kernel $kernel): int
    {
        $url = rtrim((string) ($this->option('url') ?: config('app.url')), '/');
        if (! filter_var($url, FILTER_VALIDATE_URL) || ! in_array(parse_url($url, PHP_URL_SCHEME), ['http', 'https'], true)) {
            $this->components->error("Not a full web address: \"{$url}\". Pass one with --url=https://…");

            return self::FAILURE;
        }

        $out = $this->outputFolder();
        if ($out === null) {
            return self::FAILURE;
        }

        // Render as the live site: the built assets (never the dev server's hot file),
        // links and meta tags on $url, asset paths from the site root, and nothing that
        // needs a session store or an app key, which a build machine does not have.
        Vite::useHotFile(storage_path('framework/site-export.hot'));
        Vite::createAssetPathsUsing(fn (string $path) => '/'.ltrim($path, '/'));
        URL::forceRootUrl($url);
        URL::forceScheme((string) parse_url($url, PHP_URL_SCHEME));
        config([
            'app.url' => $url,
            'app.key' => config('app.key') ?: 'base64:'.base64_encode(random_bytes(32)),
            'session.driver' => 'array',
        ]);

        $files->deleteDirectory($out);
        $files->ensureDirectoryExists($out);
        $this->copyPublicFiles($files, $out);

        foreach (self::PAGES as $route => $file) {
            // Ziggy writes its route list only once per PHP process (it assumes one page);
            // each exported page is a page of its own and needs the whole list.
            BladeRouteGenerator::$generated = false;

            $request = Request::create(route($route));
            $response = $kernel->handle($request);
            $kernel->terminate($request, $response);

            if (! $response->isOk()) {
                $reason = ($response->exception ?? null)?->getMessage() ?? "HTTP {$response->getStatusCode()}";
                $this->components->error("Could not render {$request->getRequestUri()}: {$reason}");

                return self::FAILURE;
            }

            $files->put("{$out}/{$file}", $response->getContent());
            $this->components->twoColumnDetail($request->getRequestUri(), $file);
        }

        $this->components->info("Site written to {$out}, for {$url}.");

        return self::SUCCESS;
    }

    /** Everything in public/ (images, built assets, icons) except Laravel's own files. */
    private function copyPublicFiles(Filesystem $files, string $out): void
    {
        foreach ($files->directories(public_path()) as $dir) {
            if (! in_array(basename($dir), self::SKIP, true)) {
                $files->copyDirectory($dir, $out.'/'.basename($dir));
            }
        }

        foreach ($files->files(public_path(), true) as $file) {
            if (! in_array($file->getFilename(), self::SKIP, true)) {
                $files->copy($file->getPathname(), $out.'/'.$file->getFilename());
            }
        }
    }

    /**
     * The --out folder as a full path, or null (with an error) if emptying it would be unsafe.
     * It is emptied first, so it must be new, empty or an earlier export, and never hold the
     * project or public/ ("." and ".." are resolved first: "--out=." is the project itself).
     */
    private function outputFolder(): ?string
    {
        $out = (string) $this->option('out');
        $out = self::fullPath(preg_match('#^([A-Za-z]:)?[\\\\/]#', $out) ? $out : base_path($out));
        $project = self::fullPath(base_path());
        $public = self::fullPath(public_path());

        // Case-insensitive, as on Windows: on Linux this only refuses more, never less.
        $within = fn (string $path, string $folder) => str_starts_with(strtolower($path.'/'), strtolower($folder.'/'));
        $earlierExport = collect(self::PAGES)->every(fn (string $file) => is_file("{$out}/{$file}"));

        $problem = match (true) {
            $within($project, $out), $within($public, $out) => 'it holds the project',
            $within($out, $public) => 'it is inside public/, which the export copies',
            file_exists($out) && ! is_dir($out) => 'it is a file',
            is_dir($out) && ! (new Filesystem)->isEmptyDirectory($out) && ! $earlierExport => 'it holds other files, not an earlier export',
            default => null,
        };

        if ($problem !== null) {
            $this->components->error("Refusing to empty {$out}: {$problem}. Choose a folder of its own, such as dist.");

            return null;
        }

        return $out;
    }

    /** An absolute path with forward slashes, "." and ".." resolved, links too where it exists. */
    private static function fullPath(string $path): string
    {
        $path = str_replace('\\', '/', realpath($path) ?: $path);
        $root = preg_match('#^([A-Za-z]:)?/#', $path, $match) ? $match[0] : '';

        $parts = [];
        foreach (explode('/', substr($path, strlen($root))) as $part) {
            if ($part === '..') {
                array_pop($parts);
            } elseif ($part !== '' && $part !== '.') {
                $parts[] = $part;
            }
        }

        return $root.implode('/', $parts);
    }
}
