<?php

namespace App\Http\Controllers;

use App\Models\Bank;
use App\Models\BankEntry;
use App\Models\Payout;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PayoutController extends Controller
{
    public function storePayout(Request $request)
    {
        // Logic to create a new payout
        $validator = Validator::make($request->all(), [
            'name' => 'required',
            'mode' => 'Required',
            'reference' => 'required',
            'description' => 'required',
            'payable_amount' => 'required|numeric|min:0.01',

        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }
        $type = $request->type;
        $payout = new Payout();
        $payout->staff_id  = $request->type == 'Salary' ? $request->name : null;
        $payout->expense_id = $request->type == 'Expense' ? $request->name : null;
        $payout->bank_id  = $request->bank_id;
        $payout->amount = $request->payable_amount;
        $payout->payout_type = $request->type;
        $payout->payment_method = $request->mode;
        $payout->status = 'Completed';
        $payout->paid_date = date('Y-m-d H:i:s');
        $payout->transaction_reference = $request->reference;
        $payout->notes = $request->description;
        $payout->save();

        if ($request->mode == 'Bank') {
            $budt = Bank::find($request->bank_id);
            $budt->balance -= $request->payable_amount;
            $budt->save();

            $bank = new BankEntry();
            $bank->bank_id = $request->bank_id;
            $bank->staff_id = $request->name;
            $bank->amount = $request->payable_amount;
            $bank->balance = $budt->balance;
            $bank->transaction_type = 'Debit';
            $bank->reference_number = $request->reference;
            $bank->description = $request->description;
            $bank->entry_date = date('Y-m-d');
            $bank->save();
        }

        return response()->json([
            'message' => 'Payout recorded successfully',
            'status' => 200,
            'data' => $payout
        ])->setStatusCode(200);
    }

    public function indexPayouts()
    {
        $payouts = Payout::with(['bank', 'expense', 'staff'])->orderBy('created_at', 'desc')->get();

        return response()->json([
            'status' => 200,
            'message' => 'success',
            'payouts' => $payouts
        ])->setStatusCode(200);
    }
}
