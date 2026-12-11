<?php

namespace App\Http\Controllers;

use App\Models\Theme;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ThemeController extends Controller
{
    public function index()
    {
        // Logic to retrieve and return themes
        $theme = Theme::all();
        if (!$theme) {
            return response()->json([
                'message' => 'No themes found',
                'status' => 400
            ])->setStatusCode(400);
        }
        return response()->json([
            'message' => 'success',
            'status' => 200,
            'themes' => $theme
        ])->setStatusCode(200);
    }

    public function storeTheme(Request $request)
    {
        // Logic to create a new theme
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255|unique:themes,name',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }

        $theme = new Theme();
        $theme->name = $request->name;
        $theme->save();

        return response()->json([
            'message' => 'Theme created successfully',
            'status' => 201,
            'theme' => $theme
        ])->setStatusCode(201);
    }

    public function show($id)
    {
        // Logic to retrieve and return a specific theme by ID
        $theme = Theme::find($id);
        if (!$theme) {
            return response()->json([
                'message' => 'Theme not found',
                'status' => 404
            ])->setStatusCode(404);
        }
        return response()->json([
            'status' => 'success',
            'code' => 200,
            'data' => $theme
        ])->setStatusCode(200);
    }

    public function updateTheme(Request $request, $id)
    {
        // Logic to update a specific theme by ID
        $theme = Theme::find($id);
        if (!$theme) {
            return response()->json([
                'message' => 'Theme not found',
                'status' => 400
            ])->setStatusCode(400);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }

        if ($request->has('name')) {
            $theme->name = $request->name;
        }
        $theme->save();

        return response()->json([
            'message' => 'Theme updated successfully',
            'status' => 200,
            'theme' => $theme
        ])->setStatusCode(200);
    }

    public function destroy($id)
    {
        // Logic to delete a specific theme by ID
        $theme = Theme::find($id);
        if (!$theme) {
            return response()->json([
                'message' => 'Theme not found',
                'status' => 404
            ])->setStatusCode(404);
        }
        $theme->delete();
        return response()->json([
            'message' => 'Theme deleted successfully',
            'status' => 200
        ])->setStatusCode(200);
    }
}
