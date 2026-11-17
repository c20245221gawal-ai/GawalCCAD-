<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
<<<<<<< HEAD

        <title inertia>{{ config('app.name', 'Laravel') }}</title>

        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />

        @routes
=======
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
<<<<<<< HEAD
    <body class="font-sans antialiased">
=======
    <body>
>>>>>>> 0ccf94dc603adad7d541ca022f1453d4ab12b187
        @inertia
    </body>
</html>
