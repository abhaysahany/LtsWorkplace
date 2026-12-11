<?php

namespace App\Http\Controllers;

use App\Models\StaffLeave;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class LeaveController extends Controller
{
    public function applyLeave(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'leaveType' => 'required|string',
            'startDate' => 'required|date',
            'endDate' => 'required|date|after_or_equal:start_date',
            'reason' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 400,
                'errors' => $validator->errors()
            ], 400);
        }


        // Create a new leave request
        $leaveRequest = new StaffLeave();
        $leaveRequest->staff_id = $request->id; // Assuming the staff member is authenticated
        $leaveRequest->leave_type = $request->leaveType;
        $leaveRequest->start_date = $request->startDate;
        $leaveRequest->end_date = $request->endDate;
        $leaveRequest->number_of_days = $request->calculateDays;
        $leaveRequest->reason = $request->reason;
        $leaveRequest->status = 'Pending';
        $leaveRequest->save();

        return response()->json([
            'message' => 'Leave request submitted successfully',
            'data' => $leaveRequest,
            'status' => 200
        ], 200);
    }

    public function staffLeavesData($id)
    {
        $data['sick'] = StaffLeave::where([['staff_id', $id], ['leave_type', 'Sick Leave']])->count();
        $data['personal'] = StaffLeave::where([['staff_id', $id], ['leave_type', 'Personal Leave']])->count();
        $data['vacation'] = StaffLeave::where([['staff_id', $id], ['leave_type', 'Vacation']])->count();
        $data['casual'] = StaffLeave::where([['staff_id', $id], ['leave_type', 'Casual Leave']])->count();
        return response()->json([
            'message' => 'Leaves data retrieved successfully',
            'data' => $data,
            'status' => 200
        ], 200);
    }

    public function loadStaffLeaves($id)
    {
        $leaves = StaffLeave::where('staff_id', $id)->with('staff')->get();
        return response()->json([
            'message' => 'Staff leaves retrieved successfully',
            'data' => $leaves,
            'status' => 200
        ], 200);
    }

    public function deleteLeaveRequest($id)
    {
        $leaveRequest = StaffLeave::find($id);

        if (!$leaveRequest) {
            return response()->json([
                'message' => 'Leave request not found',
                'status' => 404
            ], 404);
        }

        $leaveRequest->delete();

        return response()->json([
            'message' => 'Leave request deleted successfully',
            'status' => 200
        ], 200);
    }

    // ADMIN SIDE
    public function indexLeaveRequests()
    {
        $leaveRequests = StaffLeave::with('staff')->where('status', 'Pending')->get();
        if ($leaveRequests->isEmpty()) {
            return response()->json([
                'message' => 'No leave requests found',
                'data' => [],
                'status' => 200
            ], 200);
        }
        return response()->json([
            'message' => 'Leave requests retrieved successfully',
            'leaves' => $leaveRequests,
            'status' => 200
        ], 200);
    }

    public function updateLeaveRequest(Request $request, $id)
    {
        $leaveRequest = StaffLeave::find($id);

        if (!$leaveRequest) {
            return response()->json([
                'message' => 'Leave request not found',
                'status' => 404
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'response' => 'required',
            'reason' => 'required',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 400,
                'errors' => $validator->errors()
            ], 400);
        }
        if ($request->response === 'Approved') {
            $leaveRequest->status = $request->response;
            $leaveRequest->approval_notes = $request->reason;
            $leaveRequest->approved_at = date('Y-m-d H:i:s');
        } elseif ($request->response === 'Rejected') {
            $leaveRequest->status = $request->response;
            $leaveRequest->rejection_reason = $request->reason;
            $leaveRequest->rejected_at = date('Y-m-d H:i:s');
        }

        $leaveRequest->save();

        return response()->json([
            'message' => 'Leave request updated successfully',
            'data' => $leaveRequest,
            'status' => 200
        ], 200);
    }

    public function getLeaveData()
    {
        $leaveRequests = StaffLeave::with('staff')->whereIn('status', ['Approved', 'Rejected'])->get();
        if ($leaveRequests->isEmpty()) {
            return response()->json([
                'message' => 'No completed leave requests found',
                'data' => [],
                'status' => 200
            ], 200);
        }
        return response()->json([
            'message' => 'Completed leave requests retrieved successfully',
            'leaves' => $leaveRequests,
            'status' => 200
        ], 200);
    }
}
