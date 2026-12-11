<?php

namespace App\Http\Controllers;

use App\Models\MyTarget;
use App\Models\Staff;
use App\Models\StaffAttendance;
use App\Models\StaffKyc;
use App\Models\StaffLeave;
use App\Models\StaffSalary;
use App\Models\StaffSalaryRate;
use App\Models\StaffTimeLog;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class StaffController extends Controller
{

    public function staffDashboardData()
    {
        $totalStaff = Staff::count();
        $activeStaff = Staff::where('status', 'Active')->count();
        $inactiveStaff = Staff::where('status', 'Inactive')->count();
        $leftStaff = Staff::where('status', 'Left')->count();
        $todaysPresentStaff = StaffTimeLog::whereDate('log_date', today())->distinct('staff_id')->count('staff_id');
        $pendingLeaves = StaffLeave::where('status', 'Pending')->count();
        $active_tasks = Task::where('status', 'Pending')->count();
        $inpro_tasks = Task::where('status', 'In Progress')->count();
        $completed_tasks = Task::where('status', 'Completed')->count();
        $holidays = StaffAttendance::whereMonth('date', date('m'))->whereYear('date', date('Y'))->where('attendance_status', 'Holiday')->count();
        $presents = StaffAttendance::whereMonth('date', date('m'))->whereYear('date', date('Y'))->where('attendance_status', 'Present')->count();
        $absents = StaffAttendance::whereMonth('date', date('m'))->whereYear('date', date('Y'))->where('attendance_status', 'Absent')->count();
        $halfleaves = StaffAttendance::whereMonth('date', date('m'))->whereYear('date', date('Y'))->where('attendance_status', 'Half Day')->count();

        $staffs = Staff::all();
        $currentMonth = date('m');
        $currentYear = date('Y');

        $staffData = [];
        foreach ($staffs as $staff) {
            $attendance = StaffTimeLog::where('staff_id', $staff->id)
                ->whereMonth('created_at', $currentMonth)
                ->whereYear('created_at', $currentYear)
                ->where('status', 'Closed')
                ->get();

            $totalMinutes = 0;
            foreach ($attendance as $record) {
                $totalMinutes += ($record->working_hours * 60) + $record->working_minutes;
            }

            $staffData[] = [
                'name' => $staff->name,
                'total_minutes' => $totalMinutes,
                'total_hours' => intdiv($totalMinutes, 60),
                'total_mins' => $totalMinutes % 60
            ];

            // Calculate total working hours for this month
            $totalWorkingHours = StaffTimeLog::where('staff_id', $staff->id)
                ->whereMonth('created_at', $currentMonth)
                ->whereYear('created_at', $currentYear)
                ->sum(DB::raw('(working_hours + (working_minutes / 60))')) ?? 0;

            // Get hourly rate with null safety
            $rate = StaffSalaryRate::where('staff_id', $staff->id)->first();
            if (!$rate) {
                $hourlyRate = 0;
                $overtime = 0; // Default to 0 if no rate is found
            } else {
                $hourlyRate = $rate->hourly_rate_base;
                $overtime = $rate->hourly_rate_base;
            }

            // Calculate expected salary safely
            if ($totalWorkingHours > 200) {
                $expectedSalary = $hourlyRate > 0 ? number_format($hourlyRate * 200, 2) : 0;
                $expectedSalary += $hourlyRate > 0 ? number_format($overtime * $totalWorkingHours - 200, 2) : 0;
            } else {
                $expectedSalary = $hourlyRate > 0 ? number_format($hourlyRate * $totalWorkingHours, 2) : 0; // Cap at 200 hours
            }


            // Calculate average hours per day
            $daysWorked = StaffTimeLog::where('staff_id', $staff->id)
                ->whereMonth('created_at', $currentMonth)
                ->whereYear('created_at', $currentYear)
                ->distinct('log_date')
                ->count('log_date') ?? 1; // Default to 1 to avoid division by zero

            $averageHoursPerDay = $daysWorked > 0 ? number_format($totalWorkingHours / $daysWorked, 2) : 0;

            $performance[] = [
                'staff' => $staff,
                'tasks_assigned' => Task::where('staff_id', $staff->id)->count(),
                'tasks_completed' => Task::where('staff_id', $staff->id)->where('status', 'Completed')->count(),
                'leaves_taken' => StaffLeave::where('staff_id', $staff->id)->where('status', 'Approved')->count(),
                'average_hours_per_day' => $averageHoursPerDay,
                'expected_salary' => $expectedSalary,
                'days_worked' => $daysWorked,
                'todays_attendance' => StaffTimeLog::where('staff_id', $staff->id)->whereDate('log_date', today())->count() > 0 ? 'Present' : 'Absent'
            ];
        }

        // Sort by total minutes in descending order (highest attendance first)
        usort($staffData, function ($a, $b) {
            return $b['total_minutes'] <=> $a['total_minutes'];
        });
        //print_r($userData[0]['user']['name']);
        $result['sdata'] = $staffData;


        return response()->json([
            'status' => 200,
            'message' => 'success',
            'data' => [
                'total_staff' => $totalStaff,
                'active_staff' => $activeStaff,
                'inactive_staff' => $inactiveStaff,
                'left_staff' => $leftStaff,
                'todays_present_staff' => $todaysPresentStaff,
                'average_working_hours' => number_format(StaffAttendance::whereMonth('date', date('m'))->whereYear('date', date('Y'))->avg('total_hours'), 2),
                'total_attendence' => number_format(($presents + $halfleaves) / ($presents + $absents + $halfleaves) * 100, 2),
                'tasks' => [
                    'pending_tasks' => $active_tasks,
                    'inprogress_tasks' => $inpro_tasks,
                    'complete_tasks' => $completed_tasks,
                    'total_tasks' => Task::count(),
                ],
                'leaves' => [
                    'pending_leaves' => $pendingLeaves,
                    'approved_leaves' => StaffLeave::where('status', 'Approved')->count(),
                    'rejected_leaves' => StaffLeave::where('status', 'Rejected')->count(),
                    'total_leaves' => StaffLeave::count(),
                ],
                'attendence' => [
                    'presents' => $presents,
                    'absents' => $absents,
                    'halfdays' => $halfleaves,
                    'holidays' => $holidays,
                    'total' => $presents + $absents + $halfleaves + $holidays,
                ],
                'staff_attendance' => $result['sdata'],
                'performance' => $performance

            ]
        ])->setStatusCode(200);
    }
    public function index()
    {
        // Logic to retrieve and return all staff members
        $staffs = Staff::all();

        if (!$staffs) {
            return response()->json([
                'status' => 400,
                'message' => '400 Bad Request',
                'data' => []
            ])->setStatusCode(400);
        }

        return response()->json([
            'status' => 200,
            'message' => 'success',
            'data' => $staffs
        ])->setStatusCode(200);
    }

    public function storeStaff(Request $request)
    {
        // Logic to create a new staff member
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:staffs,email',
            'mobile' => 'required|string|max:255|unique:staffs,mobile',
            'password' => 'required|string|max:255',
            'hire_date' => 'required|date'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }

        $staff = new Staff();
        $staff->name = $request->name;
        $staff->userid = Str::random(10); // Generate a random user ID
        $staff->email = $request->email;
        $staff->mobile = $request->mobile;
        $staff->password = Hash::make($request->password);
        $staff->hire_date = date('Y-m-d', strtotime($request->hire_date));
        $staff->department = $request->department ?? 'Website Development';
        $staff->place = $request->place ?? 'Meerut';
        $staff->employment_type = $request->type ?? $request->employment_type ?? 'Full Time';
        $staff->status = $request->status ?? 'Active';
        $staff->can_manage_projects = filter_var($request->can_manage_projects, FILTER_VALIDATE_BOOLEAN);
        $staff->can_manage_hostings = filter_var($request->can_manage_hostings, FILTER_VALIDATE_BOOLEAN);
        $staff->save();

        $rate = new StaffSalaryRate();
        $rate->staff_id = $staff->id;
        $rate->save();

        return response()->json([
            'status' => 200,
            'message' => 'Staff created successfully',
            'data' => $staff
        ])->setStatusCode(200);
    }

    public function showStaff($id)
    {
        // Logic to retrieve and return a specific staff member by ID
        $staff = Staff::find($id);
        if (!$staff) {
            return response()->json([
                'status' => 400,
                'message' => '400 Bad Request',
                'data' => []
            ])->setStatusCode(400);
        }

        return response()->json([
            'status' => 200,
            'message' => 'success',
            'staff' => $staff
        ])->setStatusCode(200);
    }

    public function updateStaff(Request $request, $id)
    {
        // Logic to update a specific staff member by ID
        $staff = Staff::find($id);
        if (!$staff) {
            return response()->json([
                'status' => 400,
                'message' => '400 Bad Request',
                'data' => []
            ])->setStatusCode(400);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|string|email|max:255|unique:staff,email,' . $id,
            'mobile' => 'sometimes|required|string|max:255|unique:staff,mobile,' . $id,
            'department' => 'sometimes|required|string|max:255',
            'type' => 'sometimes|required|string|max:255',
            'hire_date' => 'sometimes|required|date',
            'place' => 'sometimes|required|string|max:255',
            'status' => 'sometimes|required|in:Active,Inactive,Left',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }

        $staff->name = $request->name ?? $staff->name;
        $staff->email = $request->email ?? $staff->email;
        $staff->mobile = $request->mobile ?? $staff->mobile;
        $staff->department = $request->department ?? $staff->department;
        $staff->employment_type = $request->type ?? $staff->employment_type;
        $staff->hire_date = $request->hire_date ? date('Y-m-d', strtotime($request->hire_date)) : $staff->hire_date;
        $staff->place = $request->place ?? $staff->place;
        $staff->status = $request->status ?? $staff->status;
        if ($request->has('can_manage_projects')) {
            $staff->can_manage_projects = filter_var($request->can_manage_projects, FILTER_VALIDATE_BOOLEAN);
        }
        if ($request->has('can_manage_hostings')) {
            $staff->can_manage_hostings = filter_var($request->can_manage_hostings, FILTER_VALIDATE_BOOLEAN);
        }
        if ($request->password) {
            $staff->password = Hash::make($request->password);
        }
        $staff->save();

        return response()->json([
            'status' => 200,
            'message' => 'Staff updated successfully',
            'staff' => $staff
        ])->setStatusCode(200);
    }

    public function deleteStaff($id)
    {
        // Logic to delete a specific staff member by ID
        $staff = Staff::find($id);
        if (!$staff) {
            return response()->json([
                'status' => 400,
                'message' => '400 Bad Request',
                'data' => []
            ])->setStatusCode(400);
        }

        $staff->delete();

        return response()->json([
            'status' => 200,
            'message' => 'Staff deleted successfully',
            'data' => []
        ])->setStatusCode(200);
    }

    public function toggleProjectPermission($id)
    {
        $staff = Staff::find($id);
        if (!$staff) {
            return response()->json([
                'status' => 404,
                'message' => 'Staff member not found'
            ], 404);
        }

        $staff->can_manage_projects = !$staff->can_manage_projects;
        $staff->save();

        return response()->json([
            'status' => 200,
            'message' => $staff->can_manage_projects
                ? "Project creation & management permission granted to {$staff->name}"
                : "Project creation & management permission revoked from {$staff->name}",
            'can_manage_projects' => (bool)$staff->can_manage_projects,
            'staff' => $staff
        ], 200);
    }

    public function toggleHostingPermission($id)
    {
        $staff = Staff::find($id);
        if (!$staff) {
            return response()->json([
                'status' => 404,
                'message' => 'Staff member not found'
            ], 404);
        }

        $staff->can_manage_hostings = !$staff->can_manage_hostings;
        $staff->save();

        return response()->json([
            'status' => 200,
            'message' => $staff->can_manage_hostings
                ? "Hosting & Domain management permission granted to {$staff->name}"
                : "Hosting & Domain management permission revoked from {$staff->name}",
            'can_manage_hostings' => (bool)$staff->can_manage_hostings,
            'staff' => $staff
        ], 200);
    }

    public function updateStaffPermissions(Request $request, $id)
    {
        $staff = Staff::find($id);
        if (!$staff) {
            return response()->json([
                'status' => 404,
                'message' => 'Staff member not found'
            ], 404);
        }

        $permissions = $request->permissions ?? [];
        if (is_string($permissions)) {
            $permissions = json_decode($permissions, true) ?: [];
        }

        // Sync can_manage_projects
        if (isset($permissions['can_manage_projects'])) {
            $staff->can_manage_projects = (bool)$permissions['can_manage_projects'];
        } elseif ($request->has('can_manage_projects')) {
            $staff->can_manage_projects = filter_var($request->can_manage_projects, FILTER_VALIDATE_BOOLEAN);
            $permissions['can_manage_projects'] = $staff->can_manage_projects;
        }

        // Sync can_manage_hostings
        if (isset($permissions['can_manage_hostings'])) {
            $staff->can_manage_hostings = (bool)$permissions['can_manage_hostings'];
        } elseif ($request->has('can_manage_hostings')) {
            $staff->can_manage_hostings = filter_var($request->can_manage_hostings, FILTER_VALIDATE_BOOLEAN);
            $permissions['can_manage_hostings'] = $staff->can_manage_hostings;
        }

        $staff->permissions = $permissions;
        $staff->save();

        return response()->json([
            'status' => 200,
            'message' => "Permissions updated successfully for {$staff->name}",
            'staff' => $staff
        ], 200);
    }

    public function bulkUpdatePermissions(Request $request)
    {
        $staffIds = $request->staff_ids ?? [];
        $permissions = $request->permissions ?? [];

        if (empty($staffIds) || !is_array($staffIds)) {
            return response()->json([
                'status' => 400,
                'message' => 'No staff members selected'
            ], 400);
        }

        foreach ($staffIds as $id) {
            $staff = Staff::find($id);
            if ($staff) {
                $currentPerms = $staff->permissions ?: [];
                $mergedPerms = array_merge($currentPerms, $permissions);
                if (isset($mergedPerms['can_manage_projects'])) {
                    $staff->can_manage_projects = (bool)$mergedPerms['can_manage_projects'];
                }
                if (isset($mergedPerms['can_manage_hostings'])) {
                    $staff->can_manage_hostings = (bool)$mergedPerms['can_manage_hostings'];
                }
                $staff->permissions = $mergedPerms;
                $staff->save();
            }
        }

        return response()->json([
            'status' => 200,
            'message' => 'Permissions updated for ' . count($staffIds) . ' staff members',
        ], 200);
    }

    public function staffPersonalDashboardData($id)
    {

        $staff = Staff::find($id);
        if (!$staff) {
            return response()->json([
                'status' => 400,
                'message' => '400 Bad Request',
                'data' => []
            ])->setStatusCode(400);
        }

        $staffs = Staff::all();
        $currentMonth = date('m');
        $currentYear = date('Y');

        $staffData = [];
        foreach ($staffs as $staff) {
            $attendance = StaffTimeLog::where('staff_id', $staff->id)
                ->whereMonth('created_at', $currentMonth)
                ->whereYear('created_at', $currentYear)
                ->where('status', 'Closed')
                ->get();

            $totalMinutes = 0;
            foreach ($attendance as $record) {
                $totalMinutes += ($record->working_hours * 60) + $record->working_minutes;
            }

            $staffData[] = [
                'name' => $staff->name,
                'total_minutes' => $totalMinutes,
                'total_hours' => intdiv($totalMinutes, 60),
                'total_mins' => $totalMinutes % 60
            ];



            // Calculate total working hours for this month
            $totalWorkingHours = StaffTimeLog::where('staff_id', $staff->id)
                ->whereMonth('created_at', $currentMonth)
                ->whereYear('created_at', $currentYear)
                ->sum(DB::raw('(working_hours + (working_minutes / 60))')) ?? 0;

            // Get hourly rate with null safety
            $rate = StaffSalaryRate::where('staff_id', $staff->id)->first();
            if (!$rate) {
                $hourlyRate = 0;
                $overtime = 0; // Default to 0 if no rate is found
            } else {
                $hourlyRate = $rate->hourly_rate_base;
                $overtime = $rate->overtime_hourly_rate ?? $rate->hourly_rate_base; // Use overtime rate if available, otherwise use base rate
            }


            // Calculate expected salary safely
            if ($totalWorkingHours > 200) {
                $expectedSalary = $hourlyRate > 0 ? $hourlyRate * 200 : 0;
                $expectedSalary += $overtime > 0 ? $overtime * $totalWorkingHours - 200 : 0;
                $expectedSalary = number_format($expectedSalary, 2);
            } else {
                $expectedSalary = $hourlyRate > 0 ? number_format($hourlyRate * $totalWorkingHours, 2) : 0; // Cap at 200 hours
            }


            // Calculate average hours per day
            $daysWorked = StaffTimeLog::where('staff_id', $staff->id)
                ->whereMonth('created_at', $currentMonth)
                ->whereYear('created_at', $currentYear)
                ->distinct('log_date')
                ->count('log_date') ?? 1; // Default to 1 to avoid division by zero

            $averageHoursPerDay = $daysWorked > 0 ? number_format($totalWorkingHours / $daysWorked, 2) : 0;

            $performance[] = [
                'staff' => $staff,
                'tasks_assigned' => Task::where('staff_id', $staff->id)->count(),
                'tasks_completed' => Task::where('staff_id', $staff->id)->where('status', 'Completed')->count(),
                'leaves_taken' => StaffLeave::where('staff_id', $staff->id)->where('status', 'Approved')->count(),
                'average_hours_per_day' => $averageHoursPerDay,
                'expected_salary' => $expectedSalary,
                'days_worked' => $daysWorked,
                'todays_attendance' => StaffTimeLog::where('staff_id', $staff->id)->whereDate('log_date', today())->count() > 0 ? 'Present' : 'Absent'
            ];
        }

        // Sort by total minutes in descending order (highest attendance first)
        usort($staffData, function ($a, $b) {
            return $b['total_minutes'] <=> $a['total_minutes'];
        });
        //print_r($userData[0]['user']['name']);
        $result['sdata'] = $staffData;

        $totalMinutes = StaffTimeLog::where('staff_id', $id)
            ->whereMonth('created_at', date('m'))
            ->whereYear('created_at', date('Y'))
            ->selectRaw('COALESCE(SUM(working_hours * 60 + working_minutes), 0) as total_minutes')
            ->value('total_minutes') ?? 0;

        $totalMinutes = (int) $totalMinutes;
        $totalWorkingHours = $totalMinutes / 60;
        $formattedTotalWorkingHours = (float) sprintf('%d.%02d', intdiv($totalMinutes, 60), $totalMinutes % 60);

        $tasksAssigned = Task::where('staff_id', $id)->count();
        $tasksCompleted = Task::where('staff_id', $id)->where('status', 'Completed')->count();
        $pendingLeaves = StaffLeave::where('staff_id', $id)->where('status', 'Pending')->count();
        $approvedLeaves = StaffLeave::where('staff_id', $id)->where('status', 'Approved')->count();
        $rejectedLeaves = StaffLeave::where('staff_id', $id)->where('status', 'Rejected')->count();



        return response()->json([
            'status' => 200,
            'message' => 'success',
            'data' => [
                'total_working_hours' => $formattedTotalWorkingHours,
                'attendence_count' => StaffAttendance::where('staff_id', $id)->whereMonth('date', date('m'))->whereYear('date', date('Y'))->count(),
                'average_hours_per_day' => number_format($totalWorkingHours / max(StaffTimeLog::where('staff_id', $id)->whereMonth('created_at', date('m'))->whereYear('created_at', date('Y'))->distinct('log_date')->count('log_date'), 1), 2),
                'tasks_assigned' => $tasksAssigned,
                'tasks_completed' => $tasksCompleted,
                'pending_leaves' => $pendingLeaves,
                'approved_leaves' => $approvedLeaves,
                'rejected_leaves' => $rejectedLeaves,
                'expected_salary' => number_format(StaffSalaryRate::where('staff_id', $id)->first()->hourly_rate_base * min($totalWorkingHours, 200), 2), // Cap at 200 hours
                'attendence_monthly' => [
                    'presents' => StaffAttendance::where('staff_id', $id)->whereMonth('date', date('m'))->whereYear('date', date('Y'))->where('attendance_status', 'Present')->count(),
                    'absents' => StaffAttendance::where('staff_id', $id)->whereMonth('date', date('m'))->whereYear('date', date('Y'))->where('attendance_status', 'Absent')->count(),
                    'halfdays' => StaffAttendance::where('staff_id', $id)->whereMonth('date', date('m'))->whereYear('date', date('Y'))->where('attendance_status', 'Half Day')->count(),
                    'holidays' => StaffAttendance::where('staff_id', $id)->whereMonth('date', date('m'))->whereYear('date', date('Y'))->where('attendance_status', 'Holiday')->count(),
                ],
                'leaves_yearly' => [
                    'approved' => StaffLeave::where('staff_id', $id)->whereYear('created_at', date('Y'))->where('status', 'Approved')->count(),
                    'rejected' =>  StaffLeave::where('staff_id', $id)->whereYear('created_at', date('Y'))->where('status', 'Rejected')->count(),
                    'pending' => StaffLeave::where('staff_id', $id)->whereYear('created_at', date('Y'))->where('status', 'Pending')->count(),
                ],
                'task_monthly' => [
                    'pending_tasks' => Task::where('staff_id', $id)->whereMonth('created_at', date('m'))->whereYear('created_at', date('Y'))->where('status', 'Pending')->count(),
                    'inprogress_tasks' => Task::where('staff_id', $id)->whereMonth('created_at', date('m'))->whereYear('created_at', date('Y'))->where('status', 'In Progress')->count(),
                    'complete_tasks' => Task::where('staff_id', $id)->whereMonth('created_at', date('m'))->whereYear('created_at', date('Y'))->where('status', 'Completed')->count(),
                ],
                'task_yearly' => [
                    'pending_tasks' => Task::where('staff_id', $id)->whereYear('created_at', date('Y'))->where('status', 'Pending')->count(),
                    'inprogress_tasks' => Task::where('staff_id', $id)->whereYear('created_at', date('Y'))->where('status', 'In Progress')->count(),
                    'complete_tasks' => Task::where('staff_id', $id)->whereYear('created_at', date('Y'))->where('status', 'Completed')->count(),
                ],
                'on_time_month' => StaffTimeLog::where('staff_id', $id)->whereMonth('created_at', date('m'))->whereYear('created_at', date('Y'))->whereTime('login_time', '<', '09:30:00')->distinct('log_date')->count(),
                'on_time_yearly' => StaffTimeLog::where('staff_id', $id)->whereYear('created_at', date('Y'))->whereTime('login_time', '<', '09:30:00')->distinct('log_date')->count(),
                'salary' => [
                    'total_salary' => number_format(StaffSalary::where('staff_id', $id)->sum('net_salary'), 2),
                    'paid_salary' => number_format(StaffSalary::where('staff_id', $id)->where('status', 'Paid')->sum('net_salary'), 2),
                    'pending_salary' => number_format(StaffSalary::where('staff_id', $id)->where('status', 'Pending')->sum('net_salary'), 2),
                    'month_count' => StaffSalary::where('staff_id', $id)->distinct('created_at')->count('created_at'),
                ],
                'salaries' => StaffSalary::where('staff_id', $id)->limit(5)->orderBy('created_at', 'desc')->get(),
                'staff_attendance' => $result['sdata'],
            ]
        ])->setStatusCode(200);
    }

    public function staffKYC()
    {
        $staffs = StaffKyc::with('staff')->get();

        if (!$staffs) {
            return response()->json([
                'status' => 400,
                'message' => '400 Bad Request',
                'data' => []
            ])->setStatusCode(400);
        }

        return response()->json([
            'status' => 200,
            'message' => 'success',
            'data' => $staffs
        ])->setStatusCode(200);
    }

    public function updateStaffKYC(Request $request, $id)
    {
        $staffKyc = StaffKyc::find($id);
        if (!$staffKyc) {
            return response()->json([
                'status' => 400,
                'message' => '400 Bad Request',
                'data' => []
            ])->setStatusCode(400);
        }

        $validator = Validator::make($request->all(), [
            'kyc_status' => 'required|in:Pending,Approved,Rejected',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }

        $staffKyc->status = $request->kyc_status;
        $staffKyc->save();

        return response()->json([
            'status' => 200,
            'message' => 'Staff KYC updated successfully',
            'data' => $staffKyc
        ])->setStatusCode(200);
    }

    public function createMyTargets(Request $request, $id)
    {
        $staff = Staff::find($id);
        if (!$staff) {
            return response()->json([
                'status' => 400,
                'message' => '400 Bad Request',
                'data' => []
            ])->setStatusCode(400);
        }

        $validator = Validator::make($request->all(), [
            'targetType' => 'required|string|max:255',
            'target' => 'required|string|max:500',
            'finishingDate' => 'required|date'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }

        // Logic to create targets for the staff member
        // This is a placeholder and should be replaced with actual target creation logic

        $var = new MyTarget();
        $var->staff_id = $id;
        $var->type = $request->targetType;
        $var->target = $request->target;
        $var->create_date = date('Y-m-d');
        $var->finish_date = date('Y-m-d', strtotime($request->finishingDate));
        $var->save();

        // Save the target to the database (this is just a placeholder)
        // You should replace this with actual database logic
        // For example: StaffTarget::create($target);

        return response()->json([
            'status' => 200,
            'message' => 'Target created successfully',
            'data' => $var
        ])->setStatusCode(200);
    }

    public function fetchTargets($id)
    {
        $staff = Staff::find($id);
        if (!$staff) {
            return response()->json([
                'status' => 400,
                'message' => '400 Bad Request',
                'data' => []
            ])->setStatusCode(400);
        }

        $targets = MyTarget::where('staff_id', $id)->with('staff')->get();

        return response()->json([
            'status' => 200,
            'message' => 'success',
            'targets' => $targets
        ])->setStatusCode(200);
    }

    public function deleteTarget($id)
    {
        $target = MyTarget::find($id);
        if (!$target) {
            return response()->json([
                'status' => 400,
                'message' => '400 Bad Request',
                'data' => []
            ])->setStatusCode(400);
        }

        $target->delete();

        return response()->json([
            'status' => 200,
            'message' => 'Target deleted successfully',
            'data' => []
        ])->setStatusCode(200);
    }
}