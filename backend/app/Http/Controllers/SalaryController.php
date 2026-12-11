<?php

namespace App\Http\Controllers;

use App\Models\Payout;
use App\Models\StaffSalary;
use Illuminate\Http\Request;

class SalaryController extends Controller
{
    public function staffSalary($id)
    {
        $salaries = StaffSalary::where('staff_id', $id)->with('staff')->get();
        if ($salaries->isEmpty()) {
            return response()->json(['message' => 'No salary records found for this staff member.'], 400);
        }

        // Example response (replace with actual logic):
        return response()->json([
            'staff_id' => $id,
            'data' => $salaries, // Replace with actual salary data
            'status' => 200
        ], 200);
    }

    public function staffPayouts($id)
    {
        $payouts = Payout::where('staff_id', $id)->with('staff')->get();
        if ($payouts->isEmpty()) {
            return response()->json(['message' => 'No salary records found for this staff member.'], 400);
        }

        // Example response (replace with actual logic):
        return response()->json([
            'staff_id' => $id,
            'data' => $payouts, // Replace with actual salary data
            'status' => 200
        ], 200);
    }
}
