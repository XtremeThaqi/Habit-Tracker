<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

// errors in the log don't show the values of the functions, one of them can be a password
ini_set('zend.exception_ignore_args', '1');

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        api: __DIR__ . '/../routes/api.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {

        $middleware->redirectGuestsTo(function () {
            return null;
        });

        $middleware->throttleApi();

        // a password can have a space at the end. Laravel knows this only for "password"
        $middleware->trimStrings(except: ['old_password']);

        // Render sends https to its proxy and http to here. The address of the user comes from nginx, see deploy/nginx.conf
        $middleware->trustProxies(at: '*', headers: Request::HEADER_X_FORWARDED_PROTO);
    })
    ->withExceptions(function (Exceptions $exceptions): void {

        $exceptions->shouldRenderJsonWhen(function ($request, $e) {
            return $request->is('api/*');
        });

        // the message of Laravel has the name of the model in it
        $exceptions->render(function (NotFoundHttpException $e, Request $request) {
            return $request->is('api/*') ? response()->json(['message' => 'Not found.'], 404) : null;
        });
    })
    ->create();
