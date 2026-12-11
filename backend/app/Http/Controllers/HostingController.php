<?php

namespace App\Http\Controllers;

use App\Models\Hosting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class HostingController extends Controller
{
    /**
     * Display a listing of hostings.
     */
    public function index()
    {
        $hostings = Hosting::with('domains')->withCount('domains')->orderBy('id', 'desc')->get();

        return response()->json([
            'status' => 200,
            'message' => 'success',
            'data' => $hostings
        ], 200);
    }

    /**
     * Store a newly created hosting.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'login_type' => 'nullable|string|max:100',
            'email' => 'nullable|string|max:255',
            'password' => 'nullable|string|max:255',
            'buy_date' => 'nullable|date',
            'expiry_date' => 'nullable|date',
            'provider' => 'nullable|string|max:255',
            'url' => 'nullable|string|max:255',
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

        $hosting = Hosting::create([
            'name' => $request->name,
            'login_type' => $request->login_type,
            'email' => $request->email,
            'password' => $request->password,
            'buy_date' => $request->buy_date,
            'expiry_date' => $request->expiry_date,
            'provider' => $request->provider,
            'url' => $request->url,
            'status' => $request->status ?? 'Active',
            'notes' => $request->notes,
        ]);

        $hosting->load('domains');
        $hosting->domains_count = 0;

        return response()->json([
            'status' => 200,
            'message' => 'Hosting created successfully',
            'data' => $hosting
        ], 200);
    }

    /**
     * Display the specified hosting.
     */
    public function show($id)
    {
        $hosting = Hosting::with('domains')->withCount('domains')->find($id);

        if (!$hosting) {
            return response()->json([
                'status' => 404,
                'message' => 'Hosting not found',
                'data' => null
            ], 404);
        }

        return response()->json([
            'status' => 200,
            'message' => 'success',
            'data' => $hosting
        ], 200);
    }

    /**
     * Update the specified hosting.
     */
    public function update(Request $request, $id)
    {
        $hosting = Hosting::find($id);

        if (!$hosting) {
            return response()->json([
                'status' => 404,
                'message' => 'Hosting not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'login_type' => 'nullable|string|max:100',
            'email' => 'nullable|string|max:255',
            'password' => 'nullable|string|max:255',
            'buy_date' => 'nullable|date',
            'expiry_date' => 'nullable|date',
            'provider' => 'nullable|string|max:255',
            'url' => 'nullable|string|max:255',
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

        $hosting->update([
            'name' => $request->name,
            'login_type' => $request->login_type,
            'email' => $request->email,
            'password' => $request->password,
            'buy_date' => $request->buy_date,
            'expiry_date' => $request->expiry_date,
            'provider' => $request->provider,
            'url' => $request->url,
            'status' => $request->status ?? $hosting->status,
            'notes' => $request->notes,
        ]);

        $hosting->load('domains');
        $hosting->loadCount('domains');

        return response()->json([
            'status' => 200,
            'message' => 'Hosting updated successfully',
            'data' => $hosting
        ], 200);
    }

    /**
     * Remove the specified hosting.
     */
    public function destroy($id)
    {
        $hosting = Hosting::find($id);

        if (!$hosting) {
            return response()->json([
                'status' => 404,
                'message' => 'Hosting not found'
            ], 404);
        }

        $hosting->delete();

        return response()->json([
            'status' => 200,
            'message' => 'Hosting deleted successfully'
        ], 200);
    }
}
