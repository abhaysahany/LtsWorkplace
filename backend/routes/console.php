<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('app:create-monthly-salary')->monthlyOn(2, '01:00');
Schedule::command('app:daily-attendence-closing')->daily();
Schedule::command('app:set-closed-log-data')->everyFifteenMinutes();
