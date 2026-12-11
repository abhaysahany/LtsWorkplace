<?php

namespace App\Http\Controllers;

use App\Models\Addon;
use App\Models\Bank;
use App\Models\BankEntry;
use App\Models\Expense;
use App\Models\Payout;
use App\Models\Project;
use App\Models\ProjectPayment;
use App\Models\Staff;
use App\Models\StaffSalary;
use App\Models\StaffSalaryRate;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    /**
     * Resolve date range from request filters (Monthly, Yearly, Custom, or All)
     */
    private function resolveDateRange(Request $request)
    {
        $filterType = $request->query('filter_type', 'all');
        $startDate = null;
        $endDate = null;
        $label = 'All Time';

        $now = Carbon::now();

        if ($filterType === 'monthly') {
            $month = (int) $request->query('month', $now->month);
            $year = (int) $request->query('year', $now->year);
            $dateObj = Carbon::createFromDate($year, $month, 1);
            $startDate = $dateObj->copy()->startOfMonth()->toDateString();
            $endDate = $dateObj->copy()->endOfMonth()->toDateString();
            $label = $dateObj->format('F Y');
        } elseif ($filterType === 'yearly') {
            $year = (int) $request->query('year', $now->year);
            $dateObj = Carbon::createFromDate($year, 1, 1);
            $startDate = $dateObj->copy()->startOfYear()->toDateString();
            $endDate = $dateObj->copy()->endOfYear()->toDateString();
            $label = "Year " . $year;
        } elseif ($filterType === 'custom') {
            $startDate = $request->query('start_date');
            $endDate = $request->query('end_date');
            if ($startDate && $endDate) {
                $label = Carbon::parse($startDate)->format('d M Y') . ' to ' . Carbon::parse($endDate)->format('d M Y');
            }
        } elseif ($filterType === 'preset') {
            $preset = $request->query('preset', 'this_month');
            if ($preset === 'this_month') {
                $startDate = $now->copy()->startOfMonth()->toDateString();
                $endDate = $now->copy()->endOfMonth()->toDateString();
                $label = 'This Month (' . $now->format('M Y') . ')';
            } elseif ($preset === 'last_month') {
                $lastM = $now->copy()->subMonth();
                $startDate = $lastM->copy()->startOfMonth()->toDateString();
                $endDate = $lastM->copy()->endOfMonth()->toDateString();
                $label = 'Last Month (' . $lastM->format('M Y') . ')';
            } elseif ($preset === 'this_quarter') {
                $startDate = $now->copy()->firstOfQuarter()->toDateString();
                $endDate = $now->copy()->lastOfQuarter()->toDateString();
                $label = 'This Quarter';
            } elseif ($preset === 'this_year') {
                $startDate = $now->copy()->startOfYear()->toDateString();
                $endDate = $now->copy()->endOfYear()->toDateString();
                $label = 'This Year (' . $now->year . ')';
            }
        } else {
            // Direct start_date and end_date query support
            if ($request->has('start_date') && $request->has('end_date') && $request->query('start_date') && $request->query('end_date')) {
                $startDate = $request->query('start_date');
                $endDate = $request->query('end_date');
                $label = Carbon::parse($startDate)->format('d M Y') . ' to ' . Carbon::parse($endDate)->format('d M Y');
            }
        }

        return [
            'filter_type' => $filterType,
            'start_date' => $startDate,
            'end_date' => $endDate,
            'label' => $label,
        ];
    }

    /**
     * Cashflow Statistics and Financial Flow Analytics
     */
    public function cashflowStatistics(Request $request)
    {
        $range = $this->resolveDateRange($request);
        $startDate = $range['start_date'];
        $endDate = $range['end_date'];

        // Total Inflows (Project & Addon payments)
        $inflowQuery = ProjectPayment::query();
        if ($startDate && $endDate) {
            $inflowQuery->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
        }
        $totalInflow = (float) $inflowQuery->sum('amount');

        // Total Outflows (Payouts: Salaries + Expenses)
        $outflowQuery = Payout::query();
        if ($startDate && $endDate) {
            $outflowQuery->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
        }
        $totalOutflow = (float) $outflowQuery->sum('amount');

        // Outflows by Category
        $salaryOutflow = (float) (clone $outflowQuery)->where('payout_type', 'Salary')->sum('amount');
        $expenseOutflow = (float) (clone $outflowQuery)->where('payout_type', 'Expense')->sum('amount');

        // Net Cashflow
        $netCashflow = $totalInflow - $totalOutflow;

        // Treasury Balances
        $banks = Bank::all();
        $totalTreasury = (float) $banks->sum('balance');
        $totalCashLiquidity = (float) $banks->filter(function ($b) {
            $name = strtolower($b->bank_name ?? $b->name ?? '');
            return str_contains($name, 'cash') || str_contains($name, 'vault') || str_contains($name, 'petty');
        })->sum('balance');
        $totalBankLiquidity = $totalTreasury - $totalCashLiquidity;
        $totalLiquidity = $totalTreasury;

        // Monthly Breakdown for the last 12 months
        $monthlyTrend = [];
        for ($i = 11; $i >= 0; $i--) {
            $monthStart = Carbon::now()->subMonths($i)->startOfMonth();
            $monthEnd = Carbon::now()->subMonths($i)->endOfMonth();
            $monthLabel = $monthStart->format('M Y');

            $mInflow = (float) ProjectPayment::whereBetween('created_at', [$monthStart, $monthEnd])->sum('amount');
            $mOutflow = (float) Payout::whereBetween('created_at', [$monthStart, $monthEnd])->sum('amount');
            $mNet = $mInflow - $mOutflow;

            $monthlyTrend[] = [
                'month' => $monthLabel,
                'inflow' => round($mInflow, 2),
                'outflow' => round($mOutflow, 2),
                'net' => round($mNet, 2),
            ];
        }

        // Expense category breakdown
        $expQuery = DB::table('payouts')
            ->leftJoin('expenses', 'payouts.expense_id', '=', 'expenses.id')
            ->where('payouts.payout_type', 'Expense');

        if ($startDate && $endDate) {
            $expQuery->whereBetween('payouts.created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
        }

        $expenseBreakdown = $expQuery
            ->select(
                DB::raw("COALESCE(expenses.name, 'General Expenses') as category"),
                DB::raw("SUM(payouts.amount) as total_amount"),
                DB::raw("COUNT(payouts.id) as count")
            )
            ->groupBy(DB::raw("COALESCE(expenses.name, 'General Expenses')"))
            ->orderByDesc('total_amount')
            ->get();

        // Recent Cashflow Activity
        $recentInflows = ProjectPayment::with(['bank', 'project'])
            ->when($startDate && $endDate, function ($q) use ($startDate, $endDate) {
                return $q->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
            })
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => 'IN-' . $item->id,
                    'type' => 'Inflow',
                    'category' => $item->project ? 'Project: ' . $item->project->project_title : 'Direct Inflow',
                    'amount' => (float) $item->amount,
                    'account' => $item->bank ? $item->bank->name : 'Cash / Bank',
                    'date' => $item->created_at ? $item->created_at->format('Y-m-d H:i') : 'N/A',
                ];
            });

        $recentOutflows = Payout::with(['bank', 'staff', 'expense'])
            ->when($startDate && $endDate, function ($q) use ($startDate, $endDate) {
                return $q->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
            })
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get()
            ->map(function ($item) {
                $recipient = 'Operating Outflow';
                if ($item->payout_type == 'Salary' && $item->staff) {
                    $recipient = 'Salary: ' . $item->staff->name;
                } elseif ($item->expense) {
                    $recipient = 'Expense: ' . $item->expense->name;
                }

                return [
                    'id' => 'OUT-' . $item->id,
                    'type' => 'Outflow',
                    'category' => $recipient,
                    'amount' => (float) $item->amount,
                    'account' => $item->bank ? $item->bank->name : 'Cash / Bank',
                    'date' => $item->created_at ? $item->created_at->format('Y-m-d H:i') : 'N/A',
                ];
            });

        $recentLedger = collect($recentInflows)->concat($recentOutflows)->sortByDesc('date')->values()->take(15);

        return response()->json([
            'status' => 200,
            'data' => [
                'period_label' => $range['label'],
                'range' => $range,
                'summary' => [
                    'total_inflow' => round($totalInflow, 2),
                    'total_outflow' => round($totalOutflow, 2),
                    'salary_outflow' => round($salaryOutflow, 2),
                    'expense_outflow' => round($expenseOutflow, 2),
                    'net_cashflow' => round($netCashflow, 2),
                    'cashflow_margin' => $totalInflow > 0 ? round(($netCashflow / $totalInflow) * 100, 1) : 0,
                    'total_liquidity' => round($totalLiquidity, 2),
                    'bank_liquidity' => round($totalBankLiquidity, 2),
                    'cash_liquidity' => round($totalCashLiquidity, 2),
                ],
                'monthly_trend' => $monthlyTrend,
                'expense_breakdown' => $expenseBreakdown,
                'banks' => $banks,
                'recent_activity' => $recentLedger,
            ]
        ], 200);
    }

    /**
     * Income & Expenses Statement (Profit & Loss Statement)
     */
    public function incomeExpenseStatement(Request $request)
    {
        $range = $this->resolveDateRange($request);
        $startDate = $range['start_date'];
        $endDate = $range['end_date'];

        // --- 1. REVENUE (Inflows & Invoiced) ---
        $proTotal = Project::query();
        $proReceived = ProjectPayment::query();
        $addonTotal = Addon::query();

        if ($startDate && $endDate) {
            $proTotal->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
            $proReceived->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
            $addonTotal->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
        }

        $grossInvoicedProjects = (float) $proTotal->sum('amount');
        $grossInvoicedAddons = (float) $addonTotal->sum('amount');
        $totalInvoicedRevenue = $grossInvoicedProjects + $grossInvoicedAddons;

        $collectedProjectRevenue = (float) $proReceived->sum('amount');
        $totalCollectedRevenue = $collectedProjectRevenue;

        // Revenue by Client/GivenBy
        $n2nRevenue = Project::where('givenBy', 'N2N Solutions');
        $personalRevenue = Project::where('givenBy', 'Personal');
        if ($startDate && $endDate) {
            $n2nRevenue->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
            $personalRevenue->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
        }
        $revenueBySource = [
            'n2n_solutions' => round((float) $n2nRevenue->sum('amount'), 2),
            'personal' => round((float) $personalRevenue->sum('amount'), 2),
            'others' => round((float) Project::whereNotIn('givenBy', ['N2N Solutions', 'Personal'])->sum('amount'), 2)
        ];

        // --- 2. OPERATING EXPENSES (OPEX) ---
        $salaryPayouts = Payout::where('payout_type', 'Salary');
        $expensePayouts = Payout::where('payout_type', 'Expense');

        if ($startDate && $endDate) {
            $salaryPayouts->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
            $expensePayouts->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
        }

        $totalSalariesPaid = (float) $salaryPayouts->sum('amount');
        $totalExpensesPaid = (float) $expensePayouts->sum('amount');
        $totalOpex = $totalSalariesPaid + $totalExpensesPaid;

        // Group expenses by type
        $expenseCategories = DB::table('payouts')
            ->leftJoin('expenses', 'payouts.expense_id', '=', 'expenses.id')
            ->where('payouts.payout_type', 'Expense')
            ->when($startDate && $endDate, function ($q) use ($startDate, $endDate) {
                return $q->whereBetween('payouts.created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
            })
            ->select(
                DB::raw("COALESCE(expenses.name, 'General Operating Expense') as name"),
                DB::raw("COALESCE(expenses.type, 'Fixed') as type"),
                DB::raw("SUM(payouts.amount) as amount"),
                DB::raw("COUNT(payouts.id) as count")
            )
            ->groupBy(DB::raw("COALESCE(expenses.name, 'General Operating Expense')"), DB::raw("COALESCE(expenses.type, 'Fixed')"))
            ->get();

        // --- 3. PROFITABILITY CALCULATIONS ---
        $grossProfit = $totalInvoicedRevenue - $totalSalariesPaid;
        $netProfit = $totalInvoicedRevenue - $totalOpex;
        $cashNetProfit = $totalCollectedRevenue - $totalOpex;

        $grossMargin = $totalInvoicedRevenue > 0 ? round(($grossProfit / $totalInvoicedRevenue) * 100, 2) : 0;
        $netMargin = $totalInvoicedRevenue > 0 ? round(($netProfit / $totalInvoicedRevenue) * 100, 2) : 0;

        return response()->json([
            'status' => 200,
            'data' => [
                'period_label' => $range['label'],
                'range' => $range,
                'period_metadata' => [
                    'period' => $range['filter_type'],
                    'start_date' => $startDate ?: 'All Time',
                    'end_date' => $endDate ?: Carbon::now()->toDateString(),
                ],
                'revenue' => [
                    'invoiced_projects' => round($grossInvoicedProjects, 2),
                    'invoiced_addons' => round($grossInvoicedAddons, 2),
                    'total_invoiced_revenue' => round($totalInvoicedRevenue, 2),
                    'collected_revenue' => round($totalCollectedRevenue, 2),
                    'outstanding_receivables' => round(max(0, $totalInvoicedRevenue - $totalCollectedRevenue), 2),
                    'by_source' => $revenueBySource,
                ],
                'expenses' => [
                    'staff_payroll' => round($totalSalariesPaid, 2),
                    'operational_expenses' => round($totalExpensesPaid, 2),
                    'total_opex' => round($totalOpex, 2),
                    'categories' => $expenseCategories,
                ],
                'profitability' => [
                    'gross_profit' => round($grossProfit, 2),
                    'gross_margin' => $grossMargin,
                    'net_operating_profit' => round($netProfit, 2),
                    'cash_net_profit' => round($cashNetProfit, 2),
                    'net_margin' => $netMargin,
                ]
            ]
        ], 200);
    }

    /**
     * Balance Sheet / Statement of Financial Position
     */
    public function balanceSheet(Request $request)
    {
        $range = $this->resolveDateRange($request);
        $endDate = $range['end_date'];

        // --- 1. CURRENT ASSETS ---
        $banks = Bank::all();
        $totalTreasury = (float) $banks->sum('balance');
        $cashBalances = (float) $banks->filter(function ($b) {
            $name = strtolower($b->bank_name ?? $b->name ?? '');
            return str_contains($name, 'cash') || str_contains($name, 'vault') || str_contains($name, 'petty');
        })->sum('balance');
        $bankBalances = $totalTreasury - $cashBalances;

        $proQuery = Project::where('status', '!=', 'Dumped');
        $addQuery = Addon::where('status', '!=', 'Dumped');

        if ($endDate) {
            $proQuery->where('created_at', '<=', $endDate . ' 23:59:59');
            $addQuery->where('created_at', '<=', $endDate . ' 23:59:59');
        }

        $projectReceivables = (float) $proQuery->sum('balance');
        $addonReceivables = (float) $addQuery->sum('balance');
        $totalReceivables = $projectReceivables + $addonReceivables;

        $totalCurrentAssets = $totalTreasury + $totalReceivables;
        $totalAssets = $totalCurrentAssets;

        // --- 2. CURRENT LIABILITIES ---
        $salQuery = StaffSalary::where('status', '!=', 'Paid');
        if ($endDate) {
            $salQuery->where('created_at', '<=', $endDate . ' 23:59:59');
        }
        $unpaidSalaryDues = (float) $salQuery->sum('net_salary');
        if ($unpaidSalaryDues == 0) {
            $unpaidSalaryDues = (float) StaffSalary::where('status', 'Pending')->sum('net_salary');
        }

        $totalCurrentLiabilities = $unpaidSalaryDues;
        $totalLiabilities = $totalCurrentLiabilities;

        // --- 3. EQUITY & NET WORTH ---
        $workingCapital = $totalCurrentAssets - $totalCurrentLiabilities;
        $retainedEarnings = $workingCapital;
        $totalEquity = $retainedEarnings;

        // Audit check
        $isBalanced = abs($totalAssets - ($totalLiabilities + $totalEquity)) < 0.01;

        // Financial Ratios
        $currentRatio = $totalLiabilities > 0 ? round($totalCurrentAssets / $totalLiabilities, 2) : 'Debt Free';
        $quickRatio = $totalLiabilities > 0 ? round($totalTreasury / $totalLiabilities, 2) : 'Debt Free';

        return response()->json([
            'status' => 200,
            'data' => [
                'period_label' => $range['label'],
                'as_of_date' => $endDate ? Carbon::parse($endDate)->toFormattedDateString() : Carbon::now()->toFormattedDateString(),
                'range' => $range,
                'assets' => [
                    'current_assets' => [
                        'cash_in_vaults' => round($cashBalances, 2),
                        'bank_deposits' => round($bankBalances, 2),
                        'total_cash_and_equivalents' => round($totalTreasury, 2),
                        'project_accounts_receivable' => round($projectReceivables, 2),
                        'addon_accounts_receivable' => round($addonReceivables, 2),
                        'total_accounts_receivable' => round($totalReceivables, 2),
                    ],
                    'total_current_assets' => round($totalCurrentAssets, 2),
                    'total_assets' => round($totalAssets, 2),
                ],
                'liabilities' => [
                    'current_liabilities' => [
                        'staff_salary_payables' => round($unpaidSalaryDues, 2),
                        'operational_payables' => 0.00,
                    ],
                    'total_current_liabilities' => round($totalCurrentLiabilities, 2),
                    'total_liabilities' => round($totalLiabilities, 2),
                ],
                'equity' => [
                    'retained_earnings' => round($retainedEarnings, 2),
                    'working_capital' => round($workingCapital, 2),
                    'total_equity' => round($totalEquity, 2),
                ],
                'audit' => [
                    'is_balanced' => $isBalanced,
                    'total_assets' => round($totalAssets, 2),
                    'total_liabilities_and_equity' => round($totalLiabilities + $totalEquity, 2),
                    'variance' => round($totalAssets - ($totalLiabilities + $totalEquity), 2),
                    'current_ratio' => $currentRatio,
                    'quick_ratio' => $quickRatio,
                ],
                'accounts' => Bank::all()
            ]
        ], 200);
    }

    /**
     * Projects Profitability Report
     */
    public function projectProfitability(Request $request)
    {
        $range = $this->resolveDateRange($request);
        $startDate = $range['start_date'];
        $endDate = $range['end_date'];

        $proQuery = Project::with(['payments'])->orderBy('created_at', 'desc');
        if ($startDate && $endDate) {
            $proQuery->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
        }

        $projects = $proQuery->get();

        $projectList = $projects->map(function ($pro) {
            $invoiced = (float) ($pro->amount ?? 0);
            $balanceDue = (float) ($pro->balance ?? 0);
            $received = $invoiced - $balanceDue;
            $collectionRate = $invoiced > 0 ? round(($received / $invoiced) * 100, 1) : 0;

            return [
                'id' => $pro->id,
                'project_title' => $pro->project_title,
                'project_id_code' => $pro->project_id ?? ('PRJ-' . $pro->id),
                'client_source' => $pro->givenBy ?? 'Direct Client',
                'status' => $pro->status ?? 'Active',
                'invoiced_amount' => round($invoiced, 2),
                'received_amount' => round($received, 2),
                'balance_due' => round($balanceDue, 2),
                'collection_rate' => $collectionRate,
                'created_at' => $pro->created_at ? $pro->created_at->format('Y-m-d') : 'N/A',
                'delivery_date' => $pro->delivery_date ?? 'Ongoing',
            ];
        });

        $totalInvoiced = (float) $projects->sum('amount');
        $totalDue = (float) $projects->sum('balance');
        $totalCollected = $totalInvoiced - $totalDue;

        return response()->json([
            'status' => 200,
            'data' => [
                'period_label' => $range['label'],
                'range' => $range,
                'summary' => [
                    'total_projects' => $projects->count(),
                    'active_projects' => $projects->where('status', 'Active')->count(),
                    'completed_projects' => $projects->where('status', 'Completed')->count(),
                    'total_contract_value' => round($totalInvoiced, 2),
                    'total_collected' => round($totalCollected, 2),
                    'total_outstanding' => round($totalDue, 2),
                    'overall_collection_rate' => $totalInvoiced > 0 ? round(($totalCollected / $totalInvoiced) * 100, 1) : 0,
                ],
                'projects' => $projectList
            ]
        ], 200);
    }

    /**
     * Payroll & Staff Cost Analytics
     */
    public function payrollReport(Request $request)
    {
        $range = $this->resolveDateRange($request);
        $startDate = $range['start_date'];
        $endDate = $range['end_date'];

        $staffs = Staff::all();

        $payoutQuery = Payout::where('payout_type', 'Salary')->with(['staff', 'bank']);
        if ($startDate && $endDate) {
            $payoutQuery->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
        }
        $salaryPayouts = $payoutQuery->orderBy('created_at', 'desc')->get();

        $currentDues = StaffSalary::where('status', '!=', 'Paid')->with('staff')->get();

        $totalPaidSalaries = (float) $salaryPayouts->sum('amount');
        $totalPendingDues = (float) $currentDues->sum('net_salary');

        // Department-wise distribution
        $deptBreakdown = $staffs->groupBy('role')->map(function ($group, $role) use ($salaryPayouts) {
            $staffIds = $group->pluck('id');
            $deptPayouts = (float) $salaryPayouts->whereIn('staff_id', $staffIds)->sum('amount');

            return [
                'role' => $role ?: 'General Staff',
                'staff_count' => $group->count(),
                'total_paid' => round($deptPayouts, 2),
            ];
        })->values();

        return response()->json([
            'status' => 200,
            'data' => [
                'period_label' => $range['label'],
                'range' => $range,
                'summary' => [
                    'total_staff' => $staffs->count(),
                    'active_staff' => $staffs->where('status', 'Active')->count(),
                    'total_paid_ytd' => round($totalPaidSalaries, 2),
                    'total_pending_dues' => round($totalPendingDues, 2),
                    'total_payout_transactions' => $salaryPayouts->count(),
                ],
                'department_breakdown' => $deptBreakdown,
                'staff_list' => $staffs,
                'recent_salary_payouts' => $salaryPayouts->take(20)->values(),
            ]
        ], 200);
    }
}
