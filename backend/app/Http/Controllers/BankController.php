<?php

namespace App\Http\Controllers;

use App\Models\Bank;
use App\Models\BankEntry;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Validator;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;


class BankController extends Controller
{
    public function index()
    {
        $banks = Bank::all();
        if (!$banks) {
            return response()->json([
                'status' => 400,
                'message' => '400 Bad Request',
                'data' => []
            ])->setStatusCode(400);
        }

        return response()->json([
            'status' => 200,
            'message' => 'success',
            'banks' => $banks
        ])->setStatusCode(200);
    }

    public function storeBank(Request $request)
    {

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'holder' => 'required|string|max:255',
            'balance' => 'required|numeric',
        ]);


        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }

        $bank = new Bank();
        $bank->bank_name = $request->name;
        $bank->account_holder_name = $request->holder;
        $bank->balance = $request->balance;
        $bank->save();

        return response()->json([
            'status' => 201,
            'message' => 'Bank created successfully',
            'bank' => $bank
        ])->setStatusCode(201);
    }

    public function showBank($id)
    {
        $bank = Bank::find($id);
        if (!$bank) {
            return response()->json([
                'status' => 400,
                'message' => '400 Bad Request',
                'data' => []
            ])->setStatusCode(400);
        }

        return response()->json([
            'status' => 200,
            'message' => 'success',
            'bank' => $bank
        ])->setStatusCode(200);
    }

    public function updateBank(Request $request, $id)
    {
        $bank = Bank::find($id);
        if (!$bank) {
            return response()->json([
                'status' => 400,
                'message' => '400 Bad Request',
                'data' => []
            ])->setStatusCode(400);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|required|string|max:255',
            'branch' => 'sometimes|required|string|max:255',
            'account_no' => 'sometimes|required|string|max:255',
            'ifsc' => 'sometimes|required|string|max:255',
            'holder' => 'sometimes|required|string|max:255',
            'status' => 'sometimes|required|string|in:Active,Inactive',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }

        $bank->bank_name = $request->name ?? $bank->bank_name;
        $bank->branch_name = $request->branch ?? $bank->branch_name;
        $bank->account_number = $request->account_no ?? $bank->account_number;
        $bank->ifsc_code = $request->ifsc ?? $bank->ifsc_code;
        $bank->account_holder_name = $request->holder ?? $bank->account_holder_name;
        $bank->balance = $request->balance ?? $bank->balance;
        $bank->upi_id = $request->upi_id ?? $bank->upi_id;
        $bank->save();

        return response()->json([
            'status' => 201,
            'message' => 'Bank updated successfully',
            'bank' => $bank
        ])->setStatusCode(201);
    }

    public function deleteBank($id)
    {
        $bank = Bank::find($id);
        if (!$bank) {
            return response()->json([
                'status' => 400,
                'message' => '400 Bad Request',
                'data' => []
            ])->setStatusCode(400);
        }

        $bank->delete();

        return response()->json([
            'status' => 200,
            'message' => 'Bank deleted successfully',
            'data' => []
        ])->setStatusCode(200);
    }

    public function saveQRCodeImage(Request $request, $id)
    {
        $bank = Bank::find($id);
        if (!$bank || $bank == null) {
            return response()->json([
                'status' => 400,
                'message' => 'Bank not Found'
            ], 400);
        }

        $validator = Validator::make($request->all(), [
            'qr_code' => 'required|mimes:png,jpg,jpeg'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 400,
                'errors' => $validator->errors()
            ], 400);
        }

        if ($bank->qr_code != '') {
            if (File::exists(public_path('uploads/bank/' . $bank->qr_code))) {
                File::delete(public_path('uploads/bank/' . $bank->qr_code));
            }

            if (File::exists(public_path('uploads/bank/small/' . $bank->qr_code))) {
                File::delete(public_path('uploads/bank/small/' . $bank->qr_code));
            }
        }

        $image = $request->qr_code;
        $ext = $image->getClientOriginalExtension();
        $imagename = strtotime('now') . '-' . $id . '.' . $ext;
        $image->move(public_path('uploads/bank'), $imagename);

        $manager = new ImageManager(Driver::class);
        $img = $manager->read(public_path('uploads/bank/' . $imagename));

        // crop the best fitting 5:3 (600x360) ratio and resize to 600x360 pixel
        $img->cover(750, 450);
        $img->save(public_path('uploads/bank/small/' . $imagename), quality: 90);

        $bank->qr_code = asset('uploads/bank/' . $imagename);
        $bank->save();



        return response()->json([
            'status' => 200,
            'bank' => $bank,
            'message' => 'Image uploaded successfully'
        ], 200);
    }

    public function bankStatement($id)
    {
        $bank = Bank::find($id);
        if (!$bank) {
            return response()->json([
                'status' => 400,
                'message' => 'Bank not Found'
            ], 400);
        }

        $entries = BankEntry::where('bank_id', $id)->with('bank')->orderBy('entry_date', 'desc')->get();

        return response()->json([
            'status' => 200,
            'message' => 'Bank statement retrieved successfully',
            'bank' => $bank,
            'entries' => $entries
        ], 200);
    }
}
