<?php

namespace App\Http\Controllers;

use App\Models\StaffSalary;
use App\Models\StaffSalaryRate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SalaryRateController extends Controller
{
    public function indexSalaryRates()
    {
        // Logic to retrieve and return all salary rates
        $rates = StaffSalaryRate::where('status', 'active')->with('staff')->get();
        if (!$rates) {
            return response()->json([
                'message' => 'No salary rates found',
                'status' => 400
            ], 404);
        }
        return response()->json([
            'message' => 'Salary rates retrieved successfully',
            'rates' => $rates,
            'status' => 200
        ], 200);
    }

    public function storeSalaryRate(Request $request)
    {
        // Logic to create a new salary rate
        $validator = Validator::make($request->all(), [
            'staff_id' => 'required|exists:staff,id',
            'hourly_rate_base' => 'required|numeric',
            'overtime_hourly_rate' => 'required|numeric',
            'effective_from' => 'required|date',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
                'status' => 400
            ], 400);
        }

        $rate = new StaffSalaryRate();
        $rate->staff_id = $request->staff_id;
        $rate->hourly_rate_base = $request->hourly_rate_base;
        $rate->overtime_hourly_rate = $request->overtime_hourly_rate;
        $rate->effective_from = $request->effective_from;
        $rate->notes = $request->notes;
        $salaryRate = $rate->save();

        return response()->json([
            'message' => 'Salary rate created successfully',
            'data' => $salaryRate,
            'status' => 201
        ], 201);
    }

    public function updateSalaryRate(Request $request, $id)
    {
        // Logic to update an existing salary rate by ID
        $rate = StaffSalaryRate::find($id);
        if (!$rate) {
            return response()->json([
                'message' => 'Salary rate not found',
                'status' => 404
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'staff_id' => 'exists:staff,id',
            'hourly_rate_base' => 'numeric',
            'overtime_hourly_rate' => 'numeric',
            'effective_from' => 'date',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
                'status' => 400
            ], 400);
        }

        $rate->hourly_rate_base = $request->hourly_rate_base ?? $rate->hourly_rate_base;
        $rate->overtime_hourly_rate = $request->overtime_hourly_rate ?? $rate->overtime_hourly_rate;
        $rate->effective_from = $request->effective_from ?? $rate->effective_from;
        $rate->notes = $request->notes ?? $rate->notes;
        $rate->save();

        return response()->json([
            'message' => 'Salary rate updated successfully',
            'data' => $rate,
            'status' => 200
        ], 200);
    }

    public function showSalaryRate($id)
    {
        // Logic to retrieve and return a specific salary rate by ID
        $rate = StaffSalaryRate::with('staff')->find($id);
        if (!$rate) {
            return response()->json([
                'message' => 'Salary rate not found',
                'status' => 404
            ], 404);
        }
        return response()->json([
            'message' => 'Salary rate retrieved successfully',
            'data' => $rate,
            'status' => 200
        ], 200);
    }

    public function allSalaries()
    {
        $data = StaffSalary::with('staff')->where('status', 'Paid')->get();
        if (!$data) {
            return response()->json([
                'message' => 'No salary rates found',
                'status' => 400
            ], 400);
        }
        return response()->json([
            'message' => 'Salary data retrieved successfully',
            'data' => $data,
            'status' => 200
        ], 200);
    }

    public function currentSalaryDues()
    {
        $data = StaffSalary::with('staff')->where('status', '!=', 'Paid')->get();
        if (!$data) {
            return response()->json([
                'message' => 'No salary rates found',
                'status' => 400
            ], 404);
        }
        return response()->json([
            'message' => 'Salary data retrieved successfully',
            'data' => $data,
            'status' => 200
        ], 200);
    }
}
