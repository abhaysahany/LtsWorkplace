<?php

namespace App\Http\Controllers;

use App\Models\Credentail;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CredentialController extends Controller
{
    public function indexProjectCredentials()
    {
        $creds = Credentail::with('project')->get();
        if (!$creds) {
            return response()->json([
                'status' => 400,
                'message' => 'No projects found'
            ], 404);
        }

        return response()->json([
            'status' => 200,
            'message' => 'Project credentials retrieved successfully',
            'creads' => $creds
        ]);
    }

    public function showProjectCredential($id)
    {
        $cred = Credentail::with('project')->find($id);
        if (!$cred) {
            return response()->json([
                'status' => 400,
                'message' => 'Project credential not found'
            ], 404);
        }

        return response()->json([
            'status' => 200,
            'message' => 'Project credential retrieved successfully',
            'cread' => $cred
        ]);
    }

    public function updateProjectCredential(Request $request, $id)
    {
        $cred = Credentail::find($id);
        if (!$cred) {
            return response()->json([
                'status' => 400,
                'message' => 'Project credential not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'email' => 'nullable|string|max:255',
            'email_password' => 'nullable|string',
            'hosting_password' => 'nullable|string|max:255',
            'hosting' => 'nullable|string|max:255',
            'gateway' => 'nullable|string|max:255',
            'gateway_email' => 'nullable|string|max:255',
            'gateway_password' => 'nullable|string|max:255',
            'login_type' => 'nullable|string|max:255',
            'wallet_address' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 400,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 400);
        }

        $cred->email = $request->email ?? $cred->email;
        $cred->email_password = $request->email_password ?? $cred->email_password;
        $cred->hosting_password = $request->hosting_password ?? $cred->hosting_password;
        $cred->hosting = $request->hosting ?? $cred->hosting;
        $cred->gateway = $request->gateway ?? $cred->gateway;
        $cred->gateway_email = $request->gateway_email ?? $cred->gateway_email;
        $cred->gateway_password = $request->gateway_password ?? $cred->gateway_password;
        $cred->login_type = $request->login_type ?? $cred->login_type;
        $cred->wallet_address = $request->wallet_address ?? $cred->wallet_address;
        $cred->save();

        return response()->json([
            'status' => 201,
            'message' => 'Project credential updated successfully',
            'cread' => $cred
        ]);
    }
}
