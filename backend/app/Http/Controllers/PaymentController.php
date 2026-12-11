<?php

namespace App\Http\Controllers;

use App\Models\Addon;
use App\Models\Bank;
use App\Models\BankEntry;
use App\Models\Expense;
use App\Models\Project;
use App\Models\ProjectPayment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PaymentController extends Controller
{

    public function payDashboardData()
    {

        $pro_total = Project::sum('amount');
        $pro_balance = Project::sum('balance');
        $pro_received = $pro_total - $pro_balance;
        $pro_dumped = Project::where('status', 'Dumped')->sum('balance'); // Assuming dumped amount is calculated separately
        $addon_total = Addon::sum('amount');
        $addon_balance = Addon::sum('balance');
        $addon_received = $addon_total - $addon_balance;
        $addon_dumped = Addon::where('status', 'Dumped')->sum('balance');

        $n2n = [
            'total' => Project::where('givenBy', 'N2N Solutions')->sum('amount'),
            'balance' => Project::where('givenBy', 'N2N Solutions')->whereNot('status', 'Dump')->sum('balance'),
            'received' => Project::where('givenBy', 'N2N Solutions')->sum('amount') - Project::where('givenBy', 'N2N Solutions')->sum('balance'),
            'dumped' => Project::where('givenBy', 'N2N Solutions')->where('status', 'Dump')->sum('amount'),
        ];

        $personal = [
            'total' => Project::where('givenBy', 'Personal')->sum('amount'),
            'balance' => Project::where('givenBy', 'Personal')->whereNot('status', 'Dump')->sum('balance'),
            'received' => Project::where('givenBy', 'Personal')->sum('amount') - Project::where('givenBy', 'Personal')->sum('balance'),
            'dumped' => Project::where('givenBy', 'Personal')->where('status', 'Dump')->sum('amount'),
        ];

        return response()->json([
            'status' => 200,
            'data' => [
                'project_payment' => [
                    'total' => $pro_total,
                    'received' =>  number_format($pro_received, 2),
                    'pending' =>  $pro_balance,
                    'dumped' => $pro_dumped,
                ],
                'addon' => [
                    'total' => $addon_total,
                    'received' => $addon_received,
                    'pending' => $addon_balance,
                    'dumped' =>  $addon_dumped,
                ],
                'given_by' => [
                    'n2n_solutions' => $n2n,
                    'personal' => $personal,
                ],
                'banks' => Bank::all(),
                'banks_total_balance' => Bank::sum('balance'),
            ]




        ])->setStatusCode(200);
    }


    public function indexProjectDues()
    {
        // Logic to retrieve project dues
        $projects = Project::where([['balance', '>', 0], ['status', '!=', 'Dumped']])->get();
        if (!$projects) {
            return response()->json([
                'message' => 'No project dues found',
                'status' => 400
            ])->setStatusCode(400);
        }
        return response()->json([
            'message' => 'Project dues retrieved successfully',
            'status' => 200,
            'projects' => $projects // Replace with actual data
        ])->setStatusCode(200);
    }

    public function indexAddonDues()
    {
        // Logic to retrieve addon dues
        $addons = Addon::where([['balance', '>', 0], ['status', '!=', 'Dumped']])->get();
        if (!$addons) {
            return response()->json([
                'message' => 'No addon dues found',
                'status' => 400
            ])->setStatusCode(400);
        }
        // Replace with actual data retrieval logic
        return response()->json([
            'message' => 'Addon dues retrieved successfully',
            'status' => 200,
            'addons' => $addons  // Replace with actual data
        ])->setStatusCode(200);
    }

    public function recordPayment(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'type' => 'required',
            'id' => 'required|integer',
            'mode' => 'Required',
            'reference' => 'required',
            'description' => 'required',
            'received_amount' => 'required|numeric|min:0.01',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }

        if ($request->type === 'Project') {
            $update = Project::find($request->id);
            $update->balance -= $request->received_amount;
            $update->save();
        } elseif ($request->type === 'Addon') {
            $update = Addon::find($request->id);
            $update->balance -= $request->received_amount;
            $update->save();
        }

        // Logic to record payment
        $pay = new ProjectPayment();
        $pay->project_id = $request->type === 'Project' ? $request->id : null;
        $pay->addon_id = $request->type === 'Addon' ? $request->id : null;
        $pay->bank_id = $request->bank_id; // Assuming bank_id is passed in the request
        $pay->payment_method = $request->mode;
        $pay->amount = $request->received_amount;
        $pay->balance = $update->balance;
        $pay->payment_reference = $request->reference;
        $pay->description = $request->description;
        $pay->payment_status = 'Completed'; // Assuming payment is completed upon recording
        $pay->payment_date = date('Y-m-d');
        $pay->save();

        if ($request->mode == 'Bank') {

            $budt = Bank::find($request->bank_id);
            $budt->balance += $request->received_amount;
            $budt->save();

            $bank = new BankEntry();
            $bank->bank_id = $request->bank_id;
            $bank->project_id = $request->type === 'Project' ? $request->id : null;
            $bank->addon_id = $request->type === 'Addon' ? $request->id : null;
            $bank->amount = $request->received_amount;
            $bank->balance = $budt->balance;
            $bank->transaction_type = 'Credit';
            $bank->reference_number = $request->reference;
            $bank->description = $request->description;
            $bank->entry_date = date('Y-m-d');
            $bank->save();
        }

        return response()->json([
            'message' => 'Payment recorded successfully',
            'status' => 201,
            'payment' => $pay,
            'update' => $update
        ])->setStatusCode(201);
    }

    public function allPayments($type, $id)
    {
        // Logic to retrieve all payments for a specific project or addon
        if ($type === 'Project') {
            $payments = ProjectPayment::where('project_id', $id)->with('bank')->get();
        } elseif ($type === 'Addon') {
            $payments = ProjectPayment::where('addon_id', $id)->with('bank')->get();
        } else {
            return response()->json([
                'message' => 'Invalid type specified',
                'status' => 400
            ])->setStatusCode(400);
        }

        if (!$payments) {
            return response()->json([
                'message' => 'No payments found for the specified type and ID',
                'status' => 400
            ])->setStatusCode(400);
        }

        return response()->json([
            'message' => 'Payments retrieved successfully',
            'status' => 200,
            'payments' => $payments
        ])->setStatusCode(200);
    }

    public function allPaymentsData(Request $request)
    {
        $payments = ProjectPayment::with(['project', 'addon', 'bank'])->get();
        if (!$payments) {
            return response()->json([
                'message' => 'No payments found for the specified type and ID',
                'status' => 400
            ])->setStatusCode(400);
        }

        return response()->json([
            'message' => 'Payments retrieved successfully',
            'status' => 200,
            'payments' => $payments
        ])->setStatusCode(200);
    }

    public function indexExpenses()
    {
        // Logic to retrieve expenses
        $expenses = Expense::orderBy('name', 'asc')->get();
        if (!$expenses) {
            return response()->json([
                'message' => 'No expenses found',
                'status' => 400
            ])->setStatusCode(400);
        }
        return response()->json([
            'message' => 'Expenses retrieved successfully',
            'status' => 200,
            'expenses' => $expenses
        ])->setStatusCode(200);
    }

    public function createExpense(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required',
            'type' => 'required',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }

        $expense = new Expense();
        $expense->name = $request->name;
        $expense->type = $request->type;
        $expense->save();

        return response()->json([
            'message' => 'Expense created successfully',
            'status' => 201,
            'expense' => $expense
        ])->setStatusCode(201);
    }

    public function updateExpense(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required',
            'type' => 'required',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'status' => 400,
                'errors' => $validator->errors()
            ])->setStatusCode(400);
        }

        $expense = Expense::find($id);
        if (!$expense) {
            return response()->json([
                'message' => 'Expense not found',
                'status' => 404
            ])->setStatusCode(404);
        }

        $expense->name = $request->name;
        $expense->type = $request->type;
        $expense->save();

        return response()->json([
            'message' => 'Expense updated successfully',
            'status' => 200,
            'expense' => $expense
        ])->setStatusCode(200);
    }
}
