<?php

namespace App\Http\Controllers;

use App\Models\StaffAttendance;
use App\Models\StaffTimeLog;
use DateTime;
use Illuminate\Http\Request;
use Jenssegers\Agent\Agent;

class AttendanceController extends Controller
{
    public function staffLoginPunch(Request $request, $id, $type)
    {
        // Logic to handle staff login punch
        // $id is the staff ID and $type can be 'in' or 'out'
        if ($type === 'in') {

            $agent = new Agent();

            $checkExistingLog = StaffTimeLog::where('staff_id', $id)
                ->where('status', 'Open')
                ->first();
            if ($checkExistingLog) {
                return response()->json([
                    'status' => 400,
                    'message' => "Staff with ID $id has already punched in and has an open log."
                ], 400);
            }

            $var = new StaffTimeLog();
            $var->staff_id = $id;
            $var->log_date  = date('Y-m-d');
            $var->login_time = date('Y-m-d H:i:s');
            $var->device_info = $agent->device();
            $var->ip_address = $request->ip();
            $var->status = 'Open';
            $var->save();
            // Handle login punch
            return response()->json([
                'status' => 200,
                'data' => $var,
                'message' => "Staff with ID $id has punched in."
            ]);
        } else {
            return response()->json([
                'status' => 400,
                'message' => "Invalid punch type. Use 'in' or 'out'."
            ], 400);
        }

        // elseif ($type === 'out') {
        //     // Handle logout punch
        //     return response()->json([
        //         'status' => 200,
        //         'message' => "Staff with ID $id has punched out."
        //     ]);
        // }
    }

    public function staffLogoutPunch(Request $request, $id, $type)
    {
        if ($type === 'out') {
            $agent = new Agent();

            $check = StaffTimeLog::where('staff_id', $id)
                ->where('status', 'Open')
                ->first();
            if (!$check) {
                return response()->json([
                    'status' => 400,
                    'message' => "No open log found for staff with ID $id. Please punch in first."
                ], 400);
            }

            $check->logout_time = date('Y-m-d H:i:s');
            $start_time = date('H:i:s', strtotime($check->login_time));
            $end_time = date('H:i:s', strtotime($check->logout_time));

            $time1 = new DateTime($start_time);
            $time2 = new DateTime($end_time);
            $interval = $time1->diff($time2);
            $hour = $interval->format('%h');
            if ($hour >= 8) {
                return response()->json([
                    'status' => 400,
                    'message' => "Please Close this >= 8 hours long attendence from attendence details page."
                ], 400);
            }
            $min = $interval->format('%i');
            $check->working_hours = $hour;
            $check->working_minutes = $min;
            $check->status = 'Closed';
            $check->save();

            // Handle logout punch
            return response()->json([
                'status' => 200,
                'data' => $check,
                'message' => "Staff with ID $id has punched out."
            ]);
        } else {
            return response()->json([
                'status' => 400,
                'message' => "Invalid punch type. Use 'in' or 'out'."
            ], 400);
        }
    }

    public function staffTodaysPunch(Request $request, $id)
    {
        $today = date('Y-m-d');
        $log = StaffTimeLog::where('staff_id', $id)
            ->whereDate('log_date', $today)
            ->orderBy('created_at', 'desc')
            ->get();

        if ($log) {
            // Get first login time (earliest)
            $firstLoginTime = $log->min('login_time');

            // Get last logout time (latest logout_time that's not null)
            $lastLogoutTime = $log->whereNotNull('logout_time')->max('logout_time');

            $logins = [
                'total_logins' => $log->count(),
                'first_login_time' => $firstLoginTime ?? '00:00:00',
                'last_logout_time' => $lastLogoutTime ?? '00:00:00',
            ];
            return response()->json([
                'status' => 200,
                'open_logs' => StaffTimeLog::where('staff_id', $id)->where('status', 'Open')->count(),
                'logs' => $log,
                'logins' => $logins,
                'message' => "Today's punch data for staff with ID $id."
            ]);
        } else {
            return response()->json([
                'status' => 404,
                'message' => "No punch data found for today for staff with ID $id."
            ], 404);
        }
    }

    public function staffAttencenceLogs(Request $request, $id)
    {
        $logs = StaffTimeLog::where('staff_id', $id)
            ->whereDate('log_date', '>=', now()->subDays(90))
            ->orderBy('created_at', 'desc')
            ->with('staff')
            ->get();

        if ($logs) {
            return response()->json([
                'status' => 200,
                'logs' => $logs,
                'message' => "Attendance logs for staff with ID $id (Last 90 days)."
            ]);
        } else {
            return response()->json([
                'status' => 404,
                'message' => "No attendance logs found for staff with ID $id."
            ], 404);
        }
    }

    public function staffMonthlyAttencenceLogs(Request $request, $id, $month, $year)
    {
        $logs = StaffAttendance::where('staff_id', $id)
            ->whereYear('date', $year)
            ->whereMonth('date', $month)
            ->orderBy('created_at', 'desc')
            ->with('staff')
            ->get();

        if ($logs) {
            foreach ($logs as $log) {
                $days[$log->date] = [
                    'status' => $log->attendance_status,
                    'hours' => $log->total_hours,
                ];
            };
            $data = [
                'toatl_present_days' => $logs->where('attendance_status', 'Present')->count(),
                'total_absent_days' => $logs->where('attendance_status', 'Absent')->count(),
                'total_leaves_days' => $logs->where('attendance_status', 'Leave')->count(),
                'total_working_hours' => $logs->sum('total_hours')
            ];
            return response()->json([
                'status' => 200,
                'logs' => $days,
                'data' => $data,
                'message' => "Attendance logs for staff with ID $id for month $month and year $year."
            ]);
        } else {
            return response()->json([
                'status' => 404,
                'message' => "No attendance logs found for staff with ID $id for month $month and year $year."
            ], 404);
        }
    }

    public function indexAttendance(Request $request, $month, $year)
    {
        $attendances = StaffAttendance::whereYear('date', $year)
            ->whereMonth('date', $month + 1)
            ->with('staff')
            ->get();

        if ($attendances) {
            return response()->json([
                'status' => 200,
                'data' => $attendances,
                'message' => "Attendance data for month $month and year $year."
            ]);
        } else {
            return response()->json([
                'status' => 404,
                'message' => "No attendance data found for month $month and year $year."
            ], 404);
        }
    }
}
