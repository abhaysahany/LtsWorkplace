<?php

namespace App\Console\Commands;

use App\Models\StaffTimeLog;
use DateTime;
use Illuminate\Console\Command;

class SetClosedLogData extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:set-closed-log-data';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Command description';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $attends = StaffTimeLog::where([['status', 'Closed'], ['logout_time', '!=', NULL], ['total_hour', NULL], ['total_minute', NULL]])->whereDate('created_at', date('Y-m-d'))->get();
        foreach ($attends as $value) {
            $var = StaffTimeLog::find($value['id']);
            $start_time = date('H:i:s', strtotime($var->login_time));
            $end_time = date('H:i:s', strtotime($var->logout_time));

            $time1 = new DateTime($start_time);
            $time2 = new DateTime($end_time);
            $interval = $time1->diff($time2);
            $hour = $interval->format('%h');
            $min = $interval->format('%i');
            $var->working_hours = $hour;
            $var->working_minutes = $min;
            $var->save();
        }
    }
}
