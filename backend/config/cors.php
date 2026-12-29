<?php

// which websites can use the API. The app on the phone is not a website, so this doesn't stop it
return [

    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => ['https://habit-erblin.vercel.app', 'http://localhost:8081'],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 7200, // 2 hours, or the browser asks before every request

    'supports_credentials' => false,

];
