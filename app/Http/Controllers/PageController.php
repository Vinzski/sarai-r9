<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

/**
 * The public pages. Each one renders an Inertia page with its title and
 * description; the hub data itself lives in resources/js/data/hubs.js.
 */
class PageController extends Controller
{
    public function home(): Response
    {
        return Inertia::render('Home', [
            'meta' => [
                'title' => 'Smarter farming in Zamboanga Peninsula',
                'description' => 'Project SARAI in DOST Region IX brings weather data, crop monitoring, '
                    .'pest identification and irrigation advice to farmers and LGUs in Zamboanga Peninsula. '
                    .'Find a SARAI Hub on the map.',
            ],
        ]);
    }

    public function hubs(): Response
    {
        return Inertia::render('Hubs/Index', [
            'meta' => [
                'title' => 'SARAI Hub map',
                'description' => 'Where to find the SARAI Hubs of DOST Region IX in Zamboanga Peninsula, '
                    .'with addresses and directions.',
            ],
        ]);
    }
}
