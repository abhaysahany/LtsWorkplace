<?php

namespace App\Http\Controllers;

use App\Models\Staff;
use App\Models\StaffAttendance;
use App\Models\StaffSalary;
use App\Models\StaffSalaryRate;
use App\Models\StaffTimeLog;
use DateTime;
use Illuminate\Http\Request;

class TempController extends Controller
{
    public function setClosedLogdata()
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

    public function dailyAttendenceClosing()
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

    public function createMonthlySalary()
    {
        $month = date('F', strtotime('-1month'));
        $year = date('Y', strtotime('-1month'));
        $users = Staff::all();
        foreach ($users as $value) {
            $staffid = $value->id;
            $total_hours = monthly_hours_completed($staffid, $month, $year);

            $rate = StaffSalaryRate::where('staff_id', $staffid)->first();
            if (!$rate) {
                continue;
            }

            if ($total_hours > 200) {
                $salary_hours = 200;
                $addon_hours = $total_hours - 200;
                $salary = $salary_hours * $rate->hourly_rate_base;
                $addon  = $addon_hours * $rate->overtime_hourly_rate;
            } else {
                $addon_hours = 0;
                $salary_hours = $total_hours;
                $salary = $total_hours * $rate->hourly_rate_base;
                $addon = 0;
            }

            $var = new StaffSalary();
            $var->staff_id = $staffid;
            $var->year = $year;
            $var->month = $month;
            $var->total_hours_month = $salary_hours;
            $var->hourly_rate_base = $rate->hourly_rate_base;
            $var->overtime_hours = $addon_hours;
            $var->overtime_hourly_rate = $rate->overtime_hourly_rate;
            $var->base_salary = $salary;
            $var->overtime_salary = $addon;
            $var->total_salary = $salary + $addon;
            $var->deductions = 0;
            $var->bonuses = 0;
            $var->net_salary = $salary + $addon;
            $var->save();
        }
    }
}
