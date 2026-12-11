<?php

namespace App\Http\Controllers;

use App\Models\Addon;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AddonController extends Controller
{
    public function index()
    {
        $addons = Addon::with('projects')->orderBy('created_at', 'desc')->get();
        if (!$addons) {
            return response()->json([
                'message' => 'No Addon found',
                'status' => 400
            ])->setStatusCode(400);
        }
        return response()->json([
            'status' => 'success',
            'code' => 200,
            'data' => $addons
        ])->setStatusCode(200);
    }

    public function storeAddons(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'project_id' => 'required|numeric|exists:projects,id',
            'amount' => 'required|decimal:0,2|min:0',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'addon_points' => 'required|string',

            // Add other fields and validation rules as needed
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }

        // Logic to create a new Addon
        $addon = new Addon();
        $addon->project_name = Project::find($request->project_id)->name; // Assuming you want to store the project name
        $addon->project_id = $request->project_id;
        $addon->amount = $request->amount;
        $addon->balance = $request->amount;
        $addon->points = $request->addon_points;
        $addon->start_date = $request->start_date;
        $addon->end_date = $request->end_date;
        $addon->save();

        return response()->json([
            'message' => 'Addon created successfully',
            'status' => 201,
            'addon' => $addon
        ])->setStatusCode(201);
    }

    public function show($id)
    {
        $addon = Addon::with('projects')->find($id);
        if (!$addon) {
            return response()->json([
                'message' => 'Addon not found',
                'status' => 400
            ])->setStatusCode(400);
        }
        return response()->json([
            'message' => 'success',
            'status' => 200,
            'addon' => $addon
        ])->setStatusCode(200);
    }

    public function update(Request $request, $id)
    {
        $addon = Addon::find($id);
        if (!$addon) {
            return response()->json([
                'message' => 'Addon not found',
                'status' => 400
            ])->setStatusCode(400);
        }

        $validator = Validator::make($request->all(), [
            'project_id' => 'required|numeric|exists:projects,id',
            'amount' => 'required|decimal:0,2|min:0',
            'end_date' => 'required|date|after_or_equal:start_date',
            'addon_points' => 'required|string',

            // Add other fields and validation rules as needed
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }

        // Logic to update the Addon
        $addon->project_name = Project::find($request->project_id)->name; // Assuming you want to update the project name
        $addon->project_id = $request->project_id;
        $addon->amount = $request->amount;
        $addon->points = $request->addon_points;
        $addon->start_date = date('Y-m-d');
        $addon->end_date = $request->end_date;
        $addon->save();

        return response()->json([
            'message' => 'Addon updated successfully',
            'status' => 200,
            'addon' => $addon
        ])->setStatusCode(200);
    }

    public function updateStatus($id, $status)
    {

        //Logic to update the status of a specific project by ID
        $addon = Addon::find($id);
        if (!$addon) {
            return response()->json([
                'message' => 'Addon not found',
                'status' => 400
            ])->setStatusCode(400);
        }

        $validStatuses = ['Open', 'Tested', 'Given', 'Completed', 'Dumped'];
        if (!in_array($status, $validStatuses)) {
            return response()->json([
                'message' => 'Invalid status value',
                'status' => 400
            ])->setStatusCode(400);
        }

        $addon->status = $status;
        $addon->save();

        return response()->json([
            'message' => 'Addon status updated successfully',
            'status' => 200,
            'data' => $addon
        ])->setStatusCode(200);
    }
}
