<?php

namespace App\Http\Controllers;

use App\Models\StaffAttendance;
use App\Models\StaffTimeLog;
use DateTime;
use Illuminate\Http\Request;

class LoginController extends Controller
{
    public function indexLoginDetails()
    {
        $logins = StaffTimeLog::with('staff')->whereDate('created_at', '>=', date('Y-m-d', strtotime('-30 days')))->orderBy('created_at', 'DESC')->get();
        if (!$logins) {
            return response()->json([
                'message' => 'No login details found',
                'status' => 400
            ], 404);
        }


        return response()->json([
            'message' => 'Login details retrieved successfully',
            'status' => 200,
            'logins' => $logins
        ], 200);
    }

    public function updateLoginDetails(Request $request, $id)
    {

        $status = $request->status;
        $login_time = $request->login_time;
        $logout_time = $request->logout_time;

        $var = StaffTimeLog::with('staff')->find($id);

        if ($status == 'Closed' && $logout_time == NULL) {
            return response()->json([
                'message' => 'Please fill logout time to closed details',
                'status' => 400,
            ], 400);
        }

        $var->login_time = $request->login_time;

        if ($logout_time != NULL && $var->login_time != NULL) {
            $loginTimestamp = strtotime($var->login_time);
            $logoutTimestamp = strtotime($logout_time);

            $diffSeconds = $logoutTimestamp - $loginTimestamp;
            $maxSeconds = 8 * 3600;

            $loginDate = date('Y-m-d', $loginTimestamp);
            $logoutDate = date('Y-m-d', $logoutTimestamp);

            if ($diffSeconds > $maxSeconds || $loginDate !== $logoutDate) {
                $eightHoursLater = $loginTimestamp + $maxSeconds;
                if (date('Y-m-d', $eightHoursLater) !== $loginDate) {
                    // Day changes when adding 8 hours -> cap to remaining time in that day
                    $logout_time = $loginDate . ' 23:59:00';
                } else {
                    // Cap to 8 hours from login time
                    $logout_time = date('Y-m-d H:i:s', $eightHoursLater);
                }
            }
            $var->logout_time = $logout_time;
        }

        $date = date('Y-m-d', strtotime($var->created_at));
        $start_time = date('H:i:s', strtotime($var->login_time));
        $end_time = date('H:i:s', strtotime($var->logout_time));

        $time1 = new DateTime($start_time);
        $time2 = new DateTime($end_time);
        $interval = $time1->diff($time2);
        $hour = $interval->format('%h');
        $min = $interval->format('%i');
        if ($logout_time != NULL) {
            $var->working_hours = $hour;
            $var->working_minutes = $min;
        }
        $var->log_date = date('Y-m-d', strtotime($var->login_time));
        $var->status = $status;
        $var->save();

        $hours = StaffTimeLog::where([['status', 'Closed'], ['staff_id', $var->staff_id]])->whereDate('log_date', $var->log_date)->sum('working_hours');
        $tmin = StaffTimeLog::where([['status', 'Closed'], ['staff_id', $var->staff_id]])->whereDate('log_date', $var->log_date)->sum('working_minutes');
        $new_hours = $hours +  intdiv($tmin, 60);
        $new_minutes = $tmin % 60;

        $qry = StaffAttendance::where('staff_id', $var->staff_id)->whereDate('date', $var->log_date)->first();
        if ($qry) {
            if ($new_hours > 5) {
                $qry->attendance_status = 'Present';
            } else {
                $qry->attendance_status = 'Half Day';
            }
            $qry->hours_attended = $new_hours;
            $qry->minutes_attended = $new_minutes;
            $qry->save();
        } else {
            if ($var->date != date('Y-m-d')) {
                $qry = new StaffAttendance();
                $qry->staff_id = $var->staff_id;
                $qry->date = $var->log_date;
                $qry->day = date('l', strtotime($var->date));
                if ($new_hours > 5) {
                    $qry->attendance_status = 'Present';
                } else {
                    $qry->attendance_status = 'Half Day';
                }
                $qry->hours_attended = $new_hours;
                $qry->minutes_attended = $new_minutes;
                $qry->total_hours = $new_hours . '.' . $new_minutes;
                $qry->approved_at = date('Y-m-d H:i:s');
                $qry->save();
            }
        }


        if ($date > date('Y-m-d')) {
            //userDailyRecord($var->memberid, $date);
            $this->updateRecord($var->memberid, $date);
        }

        session()->flash('successMsg', 'Login Details has been updated');

        return response()->json([
            'message' => 'Login details updated successfully',
            'status' => 200,
            'login' => $var
        ], 200);
    }

    private function updateRecord($memberid, $date)
    {
        $hours = StaffTimeLog::where([['status', 'Closed'], ['memberid', $memberid]])->whereDate('created_at', $date)->sum('working_hours');
        $tmin = StaffTimeLog::where([['status', 'Closed'], ['memberid', $memberid]])->whereDate('created_at', $date)->sum('working_minutes');
        $new_hours = $hours +  intdiv($tmin, 60);
        $new_minutes = $tmin % 60;

        $var = StaffAttendance::where('memberid', $memberid)->whereDate('created_at', date('Y-m-d', strtotime($date . '+1day')))->first();
        if ($var) {
            $var->memberid = $memberid;
            $var->hours_attended = $new_hours;
            $var->minutes_attended = $new_minutes;
            $var->save();
        }
    }
}
