@php
    // Each page's titles and description come from its controller as the `meta`
    // prop, so crawlers and link previews get them without running JavaScript.
    // `tab` is the short browser-tab title; `title` the fuller one for previews.
    $siteName    = config('app.name');
    $meta        = $page['props']['meta'] ?? [];
    $tab         = filled($meta['tab'] ?? null) ? $meta['tab'] : $siteName;
    $title       = filled($meta['title'] ?? null) ? $meta['title'].' — '.$siteName : $siteName;
    $description = $meta['description'] ?? '';
    $url         = url()->current();
    // Link previews use public/images/og-image.png (1200 × 630) once it is supplied.
    $ogImage     = file_exists(public_path('images/og-image.png')) ? asset('images/og-image.png') : null;
@endphp
<!DOCTYPE html>
<html lang="en" data-bs-theme="light">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title inertia>{{ $tab }}</title>
    {{-- data-inertia lets SiteLayout's <Head> replace it when the visitor moves between pages --}}
    <meta name="description" content="{{ $description }}" data-inertia="description">
    <link rel="canonical" href="{{ $url }}">
    <meta name="theme-color" content="#1E5A34">

    <meta property="og:type" content="website">
    <meta property="og:site_name" content="{{ $siteName }}">
    <meta property="og:locale" content="en_PH">
    <meta property="og:title" content="{{ $title }}">
    <meta property="og:description" content="{{ $description }}">
    <meta property="og:url" content="{{ $url }}">
    @if ($ogImage)
        <meta property="og:image" content="{{ $ogImage }}">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="630">
        <meta property="og:image:alt" content="{{ $siteName }}">
    @endif
    <meta name="twitter:card" content="{{ $ogImage ? 'summary_large_image' : 'summary' }}">
    <meta name="twitter:title" content="{{ $title }}">
    <meta name="twitter:description" content="{{ $description }}">

    {{-- The round emblem from the official SARAI CeNTRO logo, cut from the original file. --}}
    <link rel="icon" href="{{ asset('favicon.png') }}" type="image/png">
    <link rel="apple-touch-icon" href="{{ asset('apple-touch-icon.png') }}">

    {{-- Bootstrap, BootstrapVueNext and Remix Icon load from CDN — do not add them to npm.
         Keep the bootstrap-vue-next version in step with package-lock.json. --}}
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-vue-next@1.5.1/dist/bootstrap-vue-next.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/remixicon@4.9.1/fonts/remixicon.css" rel="stylesheet">

    @routes
    @vite(['resources/js/app.js'])
    @inertiaHead
</head>
<body>@inertia</body>
</html>
