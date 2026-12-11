<?php

namespace App\Http\Controllers;

use App\Models\Addon;
use App\Models\BankEntry;
use App\Models\Credentail;
use App\Models\Project;
use App\Models\ProjectPayment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ProjectController extends Controller
{
    public function proDashboardData()
    {
        $totalProjects = Project::count();
        $openProjects = Project::where('status', 'Open')->count() ?? 0;
        $testedProjects = Project::where('status', 'Tested')->count() ?? 0;
        $givenProjects = Project::where('status', 'Given')->count() ?? 0;
        $completedProjects = Project::where('status', 'Completed')->count() ?? 0;
        $dumpProjects = Project::where('status', 'Dump')->count() ?? 0;

        $years = [
            Project::whereYear('created_at', date('Y') - 2)->count(),
            Project::whereYear('created_at', date('Y') - 1)->count(),
            Project::whereYear('created_at', date('Y'))->count()
        ];

        $type = [
            'app' => Project::where('project_type', 'Mobile App')->count(),
            'website' => Project::where('project_type', 'Website')->count(),
        ];

        $n2n = [
            'total' => Project::where('givenBy', 'N2N Solutions')->count(),
            'open' => Project::where('givenBy', 'N2N Solutions')->where('status', 'Open')->count(),
            'tested' => Project::where('givenBy', 'N2N Solutions')->where('status', 'Tested')->count(),
            'given' => Project::where('givenBy', 'N2N Solutions')->where('status', 'Given')->count(),
            'completed' => Project::where('givenBy', 'N2N Solutions')->where('status', 'Completed')->count(),
            'dump' => Project::where('givenBy', 'N2N Solutions')->where('status', 'Dump')->count(),
        ];

        $personal = [
            'total' => Project::where('givenBy', 'Personal')->count(),
            'open' => Project::where('givenBy', 'Personal')->where('status', 'Open')->count(),
            'tested' => Project::where('givenBy', 'Personal')->where('status', 'Tested')->count(),
            'given' => Project::where('givenBy', 'Personal')->where('status', 'Given')->count(),
            'completed' => Project::where('givenBy', 'Personal')->where('status', 'Completed')->count(),
            'dump' => Project::where('givenBy', 'Personal')->where('status', 'Dump')->count(),
        ];

        $addon = [
            'total' => Addon::count(),
            'open' => Addon::where('status', 'Open')->count(),
            'tested' => Addon::where('status', 'Tested')->count(),
            'given' => Addon::where('status', 'Given')->count(),
            'completed' => Addon::where('status', 'Completed')->count(),
            'dump' => Addon::where('status', 'Dump')->count(),
        ];

        $open_web_data = Project::whereIn('status', ['Open', 'Tested', 'Given'])->where('project_type', 'Website')->get();
        $open_app_data = Project::whereIn('status', ['Open', 'Tested', 'Given'])->where('project_type', 'Mobile App')->get();

        return response()->json([
            'status' => 'success',
            'status' => 200,
            'data' => [
                'total_projects' => $totalProjects,
                'open_projects' => $openProjects,
                'tested_projects' => $testedProjects,
                'given_projects' => $givenProjects,
                'completed_projects' => $completedProjects,
                'dump_projects' => $dumpProjects,
                'projects_by_year' => $years,
                'projects_by_type' => $type,
                'given_by' => [
                    'n2n_solutions' => $n2n,
                    'personal' => $personal,
                    'addon' => $addon,
                ],
                'open_pro_data' => $open_web_data,
                'open_app_data' => $open_app_data,
            ]
        ])->setStatusCode(200);
    }


    public function index()
    {
        $projects = Project::with(['credential', 'payments'])->orderBy('id', 'desc')->get();
        return response()->json([
            'status' => 'success',
            'code' => 200,
            'data' => $projects
        ])->setStatusCode(200);
    }

    public function storeProjects(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'amount' => 'required|numeric|min:0',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date',
            'domain' => 'nullable|string|max:255',
            'sponsored' => 'nullable|string|max:255',
            'givenBy' => 'nullable|string|max:255',
            'project_type' => 'nullable|string|max:255',
            'technology' => 'nullable|string|max:255',
            'authentication' => 'nullable|string|max:255',
            'auth_type' => 'nullable|string|max:255',
            'deposit_type' => 'nullable|string|max:255',
            'withdrawal_type' => 'nullable|string|max:255',
            'theme' => 'nullable|string|max:255',
            'admin_theme' => 'nullable|string|max:255',
            'perticular' => 'nullable|string',
            'status' => 'nullable|string|in:Open,Tested,Given,Completed,Dumped',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }

        $pro = new Project();
        $pro->name = $request->name;
        $pro->amount = $request->amount;
        $pro->balance = $request->balance ?? $request->amount;
        $pro->start_date = $request->start_date;
        $pro->end_date = $request->end_date ?: null;
        $pro->domain = $request->domain ?: null;
        $pro->givenBy = $request->sponsored ?? $request->givenBy ?? 'N2N Solutions';
        $pro->project_type = $request->project_type ?? 'Website';
        $pro->technology = $request->technology ?? 'PHP/React';
        $pro->auth_type = $request->authentication ?? $request->auth_type ?? 'Password';
        $pro->deposit_type = $request->deposit_type ?? 'Gateway Deposit';
        $pro->withdrawal_type = $request->withdrawal_type ?? 'Gateway Withdrawal';
        $pro->theme = $request->theme ?: null;
        $pro->admin_theme = $request->admin_theme ?: null;
        $pro->perticular = $request->perticular ?: null;
        $pro->status = $request->status ?? 'Open';
        $pro->save();

        try {
            $cre = new Credentail();
            $cre->project_id = $pro->id;
            $slug = preg_replace('/[^a-zA-Z0-9]/', '', strtolower($pro->name));
            $cre->email = $request->email ?: ($slug ? "{$slug}@project.com" : "admin@project.com");
            $cre->save();
        } catch (\Exception $e) {
            // Silently handle credential creation if exists
        }

        return response()->json([
            'message' => 'Project created successfully',
            'status' => 201,
            'data' => $pro->load(['credential', 'payments'])
        ])->setStatusCode(201);
    }

    public function show($id)
    {
        $project = Project::with(['addons', 'credential', 'payments'])->find($id);
        if (!$project) {
            return response()->json([
                'message' => 'Project not found',
                'status' => 404
            ])->setStatusCode(404);
        }

        return response()->json([
            'message' => 'success',
            'status' => 200,
            'project' => $project
        ])->setStatusCode(200);
    }

    public function update(Request $request, $id)
    {
        $project = Project::find($id);
        if (!$project) {
            return response()->json([
                'message' => 'Project not found',
                'status' => 404
            ])->setStatusCode(404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|required|string|max:255',
            'amount' => 'sometimes|required|numeric',
            'start_date' => 'sometimes|required|date',
            'end_date' => 'nullable|date',
            'status' => 'nullable|string|in:Open,Tested,Given,Completed,Dumped',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }

        $project->name = $request->name ?? $project->name;
        $project->amount = $request->amount ?? $project->amount;
        if ($request->has('balance')) {
            $project->balance = $request->balance;
        }
        $project->start_date = $request->start_date ?? $project->start_date;
        $project->end_date = $request->has('end_date') ? $request->end_date : $project->end_date;
        $project->domain = $request->has('domain') ? $request->domain : $project->domain;
        $project->givenBy = $request->sponsored ?? $request->givenBy ?? $project->givenBy;
        $project->project_type = $request->project_type ?? $project->project_type;
        $project->technology = $request->technology ?? $project->technology;
        $project->auth_type = $request->authentication ?? $request->auth_type ?? $project->auth_type;
        $project->deposit_type = $request->deposit_type ?? $project->deposit_type;
        $project->withdrawal_type = $request->withdrawal_type ?? $project->withdrawal_type;
        $project->theme = $request->has('theme') ? $request->theme : $project->theme;
        $project->admin_theme = $request->has('admin_theme') ? $request->admin_theme : $project->admin_theme;
        $project->perticular = $request->has('perticular') ? $request->perticular : $project->perticular;
        if ($request->has('status') && $request->status) {
            $project->status = $request->status;
        }
        $project->save();

        return response()->json([
            'message' => 'Project updated successfully',
            'status' => 201,
            'data' => $project->load(['credential', 'payments'])
        ])->setStatusCode(201);
    }

    public function updateStatus($id, $status)
    {
        $project = Project::find($id);
        if (!$project) {
            return response()->json([
                'message' => 'Project not found',
                'status' => 404
            ])->setStatusCode(404);
        }

        $validStatuses = ['Open', 'Tested', 'Given', 'Completed', 'Dumped'];
        if (!in_array($status, $validStatuses)) {
            return response()->json([
                'message' => 'Invalid status value',
                'status' => 400
            ])->setStatusCode(400);
        }

        $project->status = $status;
        $project->save();

        return response()->json([
            'message' => 'Project status updated successfully',
            'status' => 200,
            'data' => $project
        ])->setStatusCode(200);
    }

    public function destroy($id)
    {
        $project = Project::find($id);
        if (!$project) {
            return response()->json([
                'message' => 'Project not found',
                'status' => 404
            ])->setStatusCode(404);
        }

        $project->delete();
        return response()->json([
            'message' => 'Project deleted successfully',
            'status' => 200,
            'code' => 200
        ])->setStatusCode(200);
    }

    public function getProjectPayment($id)
    {
        $entries = ProjectPayment::where('project_id', $id)->orderBy('payment_date', 'desc')->get();
        return response()->json([
            'message' => 'payment success',
            'status' => 200,
            'entries' => $entries
        ])->setStatusCode(200);
    }
}
