<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthenticationController extends Controller
{

    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|min:5',
            'email' => 'required|email|unique:users',
            'password' => 'required'
        ]);

        // this will return validation errors
        if ($validator->fails()) {
            return response()->json([
                'status' => 400,
                'errors' => $validator->errors()
            ], 400);
        }

        // save user data in database
        $var = new User();
        $var->name = $request->name;
        $var->email = $request->email;
        $var->password = Hash::make($request->password);
        $var->save();

        return response()->json([
            'status' => 200,
            'message' => 'User registered successfully'
        ], 200);
    }

    
    public function login(Request $request)
    {

        $validator = Validator::make($request->all(), [
            'email' => 'required| email',
            'password' => 'required|min:5'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }

        if (Auth::attempt($request->only('email', 'password'))) {
            $user = User::find(Auth::user()->id);

            $token = $user->createToken('token01')->plainTextToken;
            return response()->json([
                'status' => 200,
                'token' => $token,
                'data' => $user
            ])->setStatusCode(200);
        } else {
            return response()->json([
                'status' => 401,
                'message' => 'Invalid credentials entered'
            ])->setStatusCode(401);
        }
    }
}
