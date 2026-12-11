<?php

namespace App\Console\Commands;

use App\Models\Staff;
use App\Models\StaffAttendance;
use App\Models\StaffTimeLog;
use Illuminate\Console\Command;

class DailyAttendenceClosing extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:daily-attendence-closing';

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
        $users = Staff::all();
        foreach ($users as $value) {
            $staff_id  = $value->id;
            $date = date('Y-m-d', strtotime('-1day'));

            $hours = StaffTimeLog::where([['status', 'Closed'], ['staff_id', $staff_id]])->whereDate('created_at', $date)->sum('working_hours');
            $tmin = StaffTimeLog::where([['status', 'Closed'], ['staff_id', $staff_id]])->whereDate('created_at', $date)->sum('working_minutes');
            $new_hours = $hours +  intdiv($tmin, 60);
            $new_minutes = $tmin % 60;
            if ($new_hours > 0 || $new_minutes > 0) {

                $var = new StaffAttendance();
                $var->staff_id = $staff_id;
                $var->date = $date;
                $var->day = date('l', strtotime('-1day'));
                if ($new_hours > 5) {
                    $var->attendance_status = 'Present';
                } else {
                    $var->attendance_status = 'Half Day';
                }
                $var->hours_attended = $new_hours;
                $var->minutes_attended = $new_minutes;
                $var->total_hours = $new_hours . '.' . $new_minutes;
                $var->approved_at = date('Y-m-d H:i:s');
                $var->save();
            } else {
                $var = new StaffAttendance();
                $var->staff_id = $staff_id;
                $var->date = $date;
                $var->day = date('l', strtotime('-1day'));
                if ($var->day == 'Sunday') {
                    $var->attendance_status = 'Holiday';
                } else {
                    $var->attendance_status = 'Absent';
                }
                $var->hours_attended = $new_hours;
                $var->minutes_attended = $new_minutes;
                $var->total_hours = $new_hours . '.' . $new_minutes;
                $var->approved_at = date('Y-m-d H:i:s');
                $var->save();
            }
        }
    }
}