<?php

namespace App\Http\Controllers;

use App\Models\Staff;
use App\Models\StaffKyc;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;

class StaffAuthController extends Controller
{
    public function staffLogin(Request $request)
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

        $credentials = $request->only('email', 'password');

        if (Auth::guard('staff')->attempt($credentials)) {
            $staff = Staff::find(Auth::guard('staff')->user()->id);
            $token = $staff->createToken('staff-token')->plainTextToken;
            return response()->json([
                'status' => 200,
                'token' => $token,
                'data' => $staff
            ], 200);
        } else {
            return response()->json([
                'message' => 'Invalid email or password',
                'status' => 400
            ], 400);
        }
    }

    public function staffProfile(Request $request, $id)
    {

        $staff = Staff::find($id);
        if (!$staff) {
            return response()->json([
                'status' => 400,
                'message' => 'No staff found with the provided ID'
            ], 400);
        }

        $staff->name = $request->name ?? $staff->name;
        $staff->email = $request->email ?? $staff->email;
        $staff->mobile = $request->mobile ?? $staff->mobile;
        $staff->place = $request->place ?? $staff->place;
        $staff->address = $request->address ?? $staff->address;
        $staff->save();

        return response()->json([
            'status' => 200,
            'message' => 'Staff profile updated successfully',
            'data' => $staff
        ], 200);
    }

    public function getStaffProfile($id)
    {
        $staff = Staff::find($id);
        if (!$staff) {
            return response()->json([
                'status' => 404,
                'message' => 'No staff found with the provided ID',
                'data' => null
            ], 404);
        }

        return response()->json([
            'status' => 200,
            'message' => 'Staff profile fetched successfully',
            'data' => $staff,
            'can_manage_projects' => (bool)$staff->can_manage_projects,
            'can_manage_hostings' => (bool)$staff->can_manage_hostings,
            'permissions' => $staff->permissions ?? []
        ], 200);
    }

    public function staffSecurity(Request $request, $id)
    {
        $staff = Staff::find($id);
        if (!$staff) {
            return response()->json([
                'status' => 400,
                'message' => 'No staff found with the provided ID'
            ], 400);
        }

        $validater = Validator::make($request->all(), [
            'password' => 'required|min:5',
            'confirmPassword' => 'required|same:password'
        ]);

        if ($validater->fails()) {
            return response()->json([
                'status' => 400,
                'errors' => $validater->errors()
            ], 400);
        }

        $staff->password = Hash::make($request->password);
        $staff->save();

        return response()->json([
            'status' => 200,
            'message' => 'Staff password updated successfully'
        ], 200);
    }

    public function saveStaffImage(Request $request, $id)
    {
        $staff = Staff::find($id);
        if (!$staff) {
            return response()->json([
                'status' => 400,
                'message' => 'No staff found with the provided ID'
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

        if ($staff->image != '') {
            $oldImagePath = public_path('uploads/staff/' . $staff->image);
            if (file_exists($oldImagePath)) {
                unlink($oldImagePath);
            }
        }

        $image = $request->image;
        $ext = $image->getClientOriginalExtension();
        $imagename = strtotime('now') . '-' . $id . '.' . $ext;
        $image->move(public_path('uploads/staff'), $imagename);

        $manager = new ImageManager(Driver::class);
        $img = $manager->read(public_path('uploads/staff/' . $imagename));

        // crop the best fitting 5:3 (600x360) ratio and resize to 600x360 pixel
        $img->scale(500);
        $img->save(public_path('uploads/staff/small/' . $imagename), quality: 70);

        $staff->image = $imagename;
        $staff->save();

        return response()->json([
            'status' => 200,
            'data' => $staff,
            'message' => 'Image uploaded successfully'
        ], 200);
    }

    public function fetchStaffKycData($id)
    {
        $staff = StaffKyc::where('staff_id', $id)->first();
        if (!$staff) {
            return response()->json([
                'status' => 400,
                'message' => 'No staff found with the provided ID'
            ], 400);
        }

        return response()->json([
            'status' => 200,
            'data' => $staff
        ], 200);
    }

    public function updateStaffKyc(Request $request, $id)
    {
        $staffKyc = StaffKyc::where('staff_id', $id)->first();
        if ($staffKyc) {
            return response()->json([
                'status' => 400,
                'message' => 'KYC IS ALREADY DONE FOR THIS STAFF'
            ], 400);
        }

        $staffKyc = new StaffKyc();
        $staffKyc->staff_id = $id;
        $staffKyc->pan_number = $request->pan_number;
        $staffKyc->aadhar_number = $request->aadhar_number;
        $staffKyc->bank_name = $request->bank_name;
        $staffKyc->account_holder_name = $request->account_holder_name;
        $staffKyc->bank_account = $request->bank_account;
        $staffKyc->ifsc_code = $request->ifsc_code;
        $staffKyc->upi_id = $request->upi_id;
        $staffKyc->status = 'Pending';

        if ($request->aadhar_front != null) {

            $aadhar_front = $request->aadhar_front;
            $ext = $aadhar_front->getClientOriginalExtension();
            $imagename = strtotime('now') . '_front_' . $id . '.' . $ext;
            $aadhar_front->move(public_path('uploads/staff'), $imagename);
            $manager = new ImageManager(Driver::class);
            $img = $manager->read(public_path('uploads/staff/' . $imagename));
            // crop the best fitting 5:3 (600x360) ratio and resize to 600x360 pixel
            $img->scale(500);
            $img->save(public_path('uploads/staff/small/' . $imagename), quality: 70);
            $staffKyc->aadhar_front_image = $imagename;
        }

        if ($request->aadhar_back != null) {
            $aadhar_back = $request->aadhar_back;
            $ext = $aadhar_back->getClientOriginalExtension();
            $imagename = strtotime('now') . '_back_' . $id . '.' . $ext;
            $aadhar_back->move(public_path('uploads/staff'), $imagename);
            $manager = new ImageManager(Driver::class);
            $img = $manager->read(public_path('uploads/staff/' . $imagename));
            // crop the best fitting 5:3 (600x360) ratio and resize to 600x360 pixel
            $img->scale(500);
            $img->save(public_path('uploads/staff/small/' . $imagename), quality: 70);
            $staffKyc->aadhar_back_image = $imagename;
        }
        $staffKyc->save();

        $staff = Staff::find($id);
        if ($staffKyc->aadhar_front_image != null && $staffKyc->aadhar_back_image != null) {
            $staff->kyc_status = 1;
        }
        $staff->save();

        return response()->json([
            'status' => 200,
            'message' => 'Staff KYC updated successfully',
            'data' => $staffKyc,
            'staff' => $staff
        ], 200);
    }
}
