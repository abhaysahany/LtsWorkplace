<?php

use App\Models\StaffAttendance;
use App\Models\StaffTimeLog;

function monthly_hours_completed($staffid, $month, $year)
{
    $month = date('m', strtotime($month));
    $hours = StaffAttendance::where('staff_id', $staffid)->whereMonth('date', $month)->sum('hours_attended');
    if ($hours > 0) {
        $minutes = StaffAttendance::where('staff_id', $staffid)->whereMonth('date', $month)->sum('minutes_attended');
        if ($minutes % 60 > 30) {
            $total_hours = $hours + intdiv($minutes, 60) + 1;
        } else {
            $total_hours = $hours + intdiv($minutes, 60);
        }
    } else {
        $total_hours = 0;
    }
    return $total_hours;
}

function userDailyRecord($memberid, $date)
{

    $hours = StaffTimeLog::where([['status', 'Closed'], ['memberid', $memberid]])->whereDate('created_at', $date)->sum('total_hour');
    $tmin = StaffTimeLog::where([['status', 'Closed'], ['memberid', $memberid]])->whereDate('created_at', $date)->sum('total_minute');
    $new_hours = $hours +  intdiv($tmin, 60);
    $new_minutes = $tmin % 60;

    $var = StaffAttendance::where('memberid', $memberid)->whereDate('created_at', date('Y-m-d', strtotime($date . '+1day')))->first();
    if ($var) {
        $var->memberid = $memberid;
        $var->hours_attended = $new_hours;
        $var->minute_attended = $new_minutes;
        $var->save();
    }
}
