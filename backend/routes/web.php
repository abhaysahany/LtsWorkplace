<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/setClosedLogdata', [App\Http\Controllers\TempController::class, 'setClosedLogdata']);
Route::get('/dailyAttendenceClosing', [App\Http\Controllers\TempController::class, 'dailyAttendenceClosing']);
Route::get('/setSalaryData', [App\Http\Controllers\TempController::class, 'setSalaryData']);
