<?php

use App\Http\Controllers\AiTaskController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\TaskController;
use App\Http\Middleware\JwtFromCookie;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;


Route::post('/user', [AuthController::class, 'create'])->withoutMiddleware(Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class);
Route::post('/login', [AuthController::class, 'login'])->withoutMiddleware(Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->withoutMiddleware(Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class);
Route::post('/reset-password', [AuthController::class, 'resetPassword'])->withoutMiddleware(Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class);
Route::post('/refresh', [AuthController::class, 'refresh'])->withoutMiddleware(Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class);

Route::get('/csrf-token', function () {
    $token = Str::random(64);

    return response()
        ->json([
            'csrf_token' => $token,
        ])
        ->cookie(
            'tasker_csrf',
            $token,
            60,       // 60 minutes
            '/',
            null,     // domain
            true,     // secure
            false,    // httpOnly
            false,    // raw
            'None'    // sameSite
        );
});

Route::middleware('auth:api')->get('/me', function (Request $request) {
    return response()->json([
        'user' => auth()->user(),
    ]);
});

Route::group([

    'middleware' => ['auth:api'],

], function () {
    Route::post('/logout', [AuthController::class, 'logout'])->withoutMiddleware(Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class);
    Route::get('/users', [AuthController::class, 'users']);
    Route::get('/user', [AuthController::class, 'user']);

    //task routes
    Route::get('/tasks', [TaskController::class, 'index']);
    Route::post('/tasks', [TaskController::class, 'create']);
    Route::get('/task/{id}', [TaskController::class, 'show']);
    Route::put('/task/{id}', [TaskController::class, 'update']);
    Route::delete('/task/{id}', [TaskController::class, 'delete']);
    Route::patch('/task/status/{id}', [TaskController::class, 'updateStatus']);

    //ai task routes
    Route::post('/ai-tasks/polish-text', [AiTaskController::class, 'polishText']);
    Route::post('/ai-tasks/store', [AiTaskController::class, 'store']);
});
