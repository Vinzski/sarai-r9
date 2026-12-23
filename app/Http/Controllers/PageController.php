<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

/**
 * The public pages. Each one renders an Inertia page with its meta: `tab` is the
 * browser-tab title; `title` and `description` are for link previews and
 * search results. The hub data itself lives in resources/js/data/hubs.js.
 */
class PageController extends Controller
{
    public function home(): Response
    {
        return Inertia::render('Home', [
            'meta' => [
                'tab' => 'SARAI',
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
                'tab' => 'Hub map — SARAI',
                'title' => 'SARAI Hub map',
                'description' => 'Where to find the SARAI Hub in every DOST region of the Philippines, '
                    .'with addresses, contacts and directions.',
            ],
        ]);
    }
}
