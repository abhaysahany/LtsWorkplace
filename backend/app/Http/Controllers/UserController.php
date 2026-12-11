<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;

class UserController extends Controller
{
    public function updateProfile(Request $request, $id)
    {
        $user = User::find($id);
        if (!$user) {
            return response()->json([
                'status' => 400,
                'message' => 'No user found with the provided ID'
            ], 400);
        }

        $user->name = $request->name ?? $user->name;
        $user->email = $request->email ?? $user->email;
        $user->mobile = $request->mobile ?? $user->mobile;
        $user->address = $request->address ?? $user->address;
        $user->save();

        return response()->json([
            'status' => 200,
            'message' => 'User profile updated successfully',
            'data' => $user
        ], 200);
    }

    public function saveUserImage(Request $request, $id)
    {
        $user = User::find($id);
        if (!$user) {
            return response()->json([
                'status' => 400,
                'message' => 'No user found with the provided ID'
            ], 400);
        }

        $validator = Validator::make($request->all(), [
            'image' => 'required|mimes:png,jpg,jpeg'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 400,
                'errors' => $validator->errors()
            ], 400);
        }

        if ($user->image != '') {
            $oldImagePath = public_path('uploads/user/' . $user->image);
            if (file_exists($oldImagePath)) {
                unlink($oldImagePath);
            }
        }

        $image = $request->image;
        $ext = $image->getClientOriginalExtension();
        $imagename = strtotime('now') . '-' . $id . '.' . $ext;
        $image->move(public_path('uploads/user'), $imagename);

        $manager = new ImageManager(Driver::class);
        $img = $manager->read(public_path('uploads/user/' . $imagename));

        // crop the best fitting 5:3 (600x360) ratio and resize to 600x360 pixel
        $img->scale(500);
        $img->save(public_path('uploads/user/small/' . $imagename), quality: 70);

        $user->image = $imagename;
        $user->save();

        return response()->json([
            'status' => 200,
            'data' => $user,
            'message' => 'Image uploaded successfully'
        ], 200);
    }

    public function changePassword(Request $request, $id)
    {
        $user = User::find($id);
        if (!$user) {
            return response()->json([
                'status' => 400,
                'message' => 'No user found with the provided ID'
            ], 400);
        }

        $validator = Validator::make($request->all(), [
            'password' => 'required|min:5',
            'confirmPassword' => 'required|same:password'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 400,
                'errors' => $validator->errors()
            ], 400);
        }

        $user->password = Hash::make($request->password);
        $user->save();

        return response()->json([
            'status' => 200,
            'message' => 'Password updated successfully'
        ], 200);
    }
}
