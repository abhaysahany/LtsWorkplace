<?php

namespace App\Http\Controllers;

use App\Models\Domain;
use App\Models\Hosting;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class DomainController extends Controller
{
    /**
     * Display a listing of domains.
     */
    public function index()
    {
        $domains = Domain::with(['hosting', 'project'])->orderBy('id', 'desc')->get();

        return response()->json([
            'status' => 200,
            'message' => 'success',
            'data' => $domains
        ], 200);
    }

    /**
     * Store a newly created domain.
     */
    public function store(Request $request)
    {
        $input = $request->all();
        if (empty($input['name']) && !empty($input['domain_name'])) {
            $input['name'] = $input['domain_name'];
        }

        $validator = Validator::make($input, [
            'name' => 'required|string|max:255',
            'hosting_id' => 'nullable|exists:hostings,id',
            'hosting_name' => 'nullable|string|max:255',
            'project_id' => 'nullable|exists:projects,id',
            'project_name' => 'nullable|string|max:255',
            'buy_date' => 'nullable|date',
            'expiry_date' => 'nullable|date',
            'registrar' => 'nullable|string|max:255',
            'status' => 'nullable|string|max:50',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 400,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 400);
        }

        // Resolve hosting_name if hosting_id is provided
        $hostingName = $request->hosting_name;
        if ($request->filled('hosting_id') && empty($hostingName)) {
            $h = Hosting::find($request->hosting_id);
            if ($h) $hostingName = $h->name;
        }

        // Resolve project_name if project_id is provided
        $projectName = $request->project_name;
        if ($request->filled('project_id') && empty($projectName)) {
            $p = Project::find($request->project_id);
            if ($p) $projectName = $p->name;
        }

        $domain = Domain::create([
            'name' => $input['name'],
            'hosting_id' => $request->hosting_id,
            'hosting_name' => $hostingName,
            'project_id' => $request->project_id,
            'project_name' => $projectName,
            'buy_date' => $request->buy_date,
            'expiry_date' => $request->expiry_date,
            'registrar' => $request->registrar,
            'status' => $request->status ?? 'Active',
            'notes' => $request->notes,
        ]);

        return response()->json([
            'status' => 200,
            'message' => 'Domain created successfully',
            'data' => $domain->load(['hosting', 'project'])
        ], 200);
    }

    /**
     * Display the specified domain.
     */
    public function show($id)
    {
        $domain = Domain::with(['hosting', 'project'])->find($id);

        if (!$domain) {
            return response()->json([
                'status' => 404,
                'message' => 'Domain not found',
                'data' => null
            ], 404);
        }

        return response()->json([
            'status' => 200,
            'message' => 'success',
            'data' => $domain
        ], 200);
    }

    /**
     * Update the specified domain.
     */
    public function update(Request $request, $id)
    {
        $domain = Domain::find($id);

        if (!$domain) {
            return response()->json([
                'status' => 404,
                'message' => 'Domain not found'
            ], 404);
        }

        $input = $request->all();
        if (empty($input['name']) && !empty($input['domain_name'])) {
            $input['name'] = $input['domain_name'];
        }

        $validator = Validator::make($input, [
            'name' => 'required|string|max:255',
            'hosting_id' => 'nullable|exists:hostings,id',
            'hosting_name' => 'nullable|string|max:255',
            'project_id' => 'nullable|exists:projects,id',
            'project_name' => 'nullable|string|max:255',
            'buy_date' => 'nullable|date',
            'expiry_date' => 'nullable|date',
            'registrar' => 'nullable|string|max:255',
            'status' => 'nullable|string|max:50',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 400,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 400);
        }

        $hostingName = $request->hosting_name;
        if ($request->filled('hosting_id')) {
            $h = Hosting::find($request->hosting_id);
            if ($h) $hostingName = $h->name;
        }

        $projectName = $request->project_name;
        if ($request->filled('project_id')) {
            $p = Project::find($request->project_id);
            if ($p) $projectName = $p->name;
        }

        $domain->update([
            'name' => $input['name'],
            'hosting_id' => $request->hosting_id,
            'hosting_name' => $hostingName ?? $domain->hosting_name,
            'project_id' => $request->project_id,
            'project_name' => $projectName ?? $domain->project_name,
            'buy_date' => $request->buy_date,
            'expiry_date' => $request->expiry_date,
            'registrar' => $request->registrar,
            'status' => $request->status ?? $domain->status,
            'notes' => $request->notes,
        ]);

        return response()->json([
            'status' => 200,
            'message' => 'Domain updated successfully',
            'data' => $domain->load(['hosting', 'project'])
        ], 200);
    }

    /**
     * Remove the specified domain.
     */
    public function destroy($id)
    {
        $domain = Domain::find($id);

        if (!$domain) {
            return response()->json([
                'status' => 404,
                'message' => 'Domain not found'
            ], 404);
        }

        $domain->delete();

        return response()->json([
            'status' => 200,
            'message' => 'Domain deleted successfully'
        ], 200);
    }
}
