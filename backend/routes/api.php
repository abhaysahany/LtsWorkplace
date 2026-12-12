<?php

use App\Http\Controllers\AddonController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\AuthenticationController;
use App\Http\Controllers\BankController;
use App\Http\Controllers\CredentialController;
use App\Http\Controllers\DomainController;
use App\Http\Controllers\HostingController;
use App\Http\Controllers\LeaveController;
use App\Http\Controllers\LoginController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\PayoutController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\SalaryController;
use App\Http\Controllers\SalaryRateController;
use App\Http\Controllers\StaffAuthController;
use App\Http\Controllers\StaffController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\ThemeController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\UserDataController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');


Route::post('/login', [AuthenticationController::class, 'login']);
Route::post('/register', [AuthenticationController::class, 'register']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthenticationController::class, 'logout']);

    Route::post('/update-profile/{id}', [UserController::class, 'updateProfile']); // New route for
    Route::post('/save-user-image/{id}', [UserController::class, 'saveUserImage']); // New route for
    Route::post('/change-password/{id}', [UserController::class, 'changePassword']); // New route for

    // Dashboard related routes
    Route::get('/project-dashboard-data', [ProjectController::class, 'proDashboardData']);
    Route::get('/payment-dashboard-data', [PaymentController::class, 'payDashboardData']);
    Route::get('/staff-dashboard-data', [StaffController::class, 'staffDashboardData']);

    // Projects related routes
    Route::get('/projects', [ProjectController::class, 'index']);
    Route::post('/create-projects', [ProjectController::class, 'storeProjects']);
    Route::get('/project/{id}', [ProjectController::class, 'show']);
    Route::put('/update-projects/{id}', [ProjectController::class, 'update']);
    Route::get('/update-project-status/{id}/{status}', [ProjectController::class, 'updateStatus']);
    Route::delete('/delete-projects/{id}', [ProjectController::class, 'destroy']);
    Route::get('/project-payment/{id}', [ProjectController::class, 'getProjectPayment']);



    // Addon related routes
    Route::get('/addons', [AddonController::class, 'index']);
    Route::post('/create-addon', [AddonController::class, 'storeAddons']);
    Route::get('/addon/{id}', [AddonController::class, 'show']);
    Route::put('/update-addon/{id}', [AddonController::class, 'update']);
    Route::delete('/delete-addon/{id}', [AddonController::class, 'destroy']);
    Route::get('/update-addon-status/{id}/{status}', [AddonController::class, 'updateStatus']);

    // Bank related routes
    Route::get('/banks', [BankController::class, 'index']);
    Route::post('/create-bank', [BankController::class, 'storeBank']);
    Route::get('/bank/{id}', [BankController::class, 'showBank']);
    Route::put('/update-bank/{id}', [BankController::class, 'updateBank']);
    Route::delete('/delete-bank/{id}', [BankController::class, 'deleteBank']);
    Route::post('/save-qrcode-image/{id}', [BankController::class, 'saveQRCodeImage']);
    Route::get('/bank-statement/{id}', [BankController::class, 'bankStatement']); // New route for


    //Staff related routes
    Route::get('/staffs', [StaffController::class, 'index']);
    Route::post('/create-staff', [StaffController::class, 'storeStaff']);
    Route::get('/staff/{id}', [StaffController::class, 'showStaff']);
    Route::put('/update-staff/{id}', [StaffController::class, 'updateStaff']);
    Route::delete('/delete-staff/{id}', [StaffController::class, 'deleteStaff']);
    Route::get('/staffs-kycs', [StaffController::class, 'staffKYC']); // New route for
    Route::put('/update-staff-kyc/{id}', [StaffController::class, 'updateStaffKYC']); // New route for
    Route::post('/toggle-staff-project-permission/{id}', [StaffController::class, 'toggleProjectPermission']);
    Route::get('/toggle-staff-project-permission/{id}', [StaffController::class, 'toggleProjectPermission']);
    Route::put('/update-staff-permissions/{id}', [StaffController::class, 'updateStaffPermissions']);
    Route::post('/update-staff-permissions/{id}', [StaffController::class, 'updateStaffPermissions']);
    Route::post('/bulk-update-staff-permissions', [StaffController::class, 'bulkUpdatePermissions']);

    //Salary rate related routes
    Route::get('/salary-rates', [SalaryRateController::class, 'indexSalaryRates']);
    Route::post('/create-salary-rate', [SalaryRateController::class, 'storeSalaryRate']);
    Route::get('/salary-rate/{id}', [SalaryRateController::class, 'showSalaryRate']);
    Route::put('/update-salary-rate/{id}', [SalaryRateController::class, 'updateSalaryRate']);
    Route::delete('/delete-salary-rate/{id}', [SalaryRateController::class, 'deleteSalaryRate']);
    Route::get('/all-salaries', [SalaryRateController::class, 'allSalaries']); // New route for
    Route::get('/current-salaries', [SalaryRateController::class, 'currentSalaryDues']); // New route for



    //Thmeme related routes
    Route::get('/themes', [ThemeController::class, 'index']);
    Route::post('/create-theme', [ThemeController::class, 'storeTheme']);
    Route::get('/theme/{id}', [ThemeController::class, 'show']);
    Route::put('/update-theme/{id}', [ThemeController::class, 'updateTheme']);
    Route::delete('/delete-theme/{id}', [ThemeController::class, 'deleteTheme']);

    // PROJECT CREDENTAILS RELATE ROUTES
    Route::get('/project-credentials', [CredentialController::class, 'indexProjectCredentials']);
    Route::post('/create-project-credential', [CredentialController::class, 'storeProjectCredential']);
    Route::get('/project-credentials/{id}', [CredentialController::class, 'showProjectCredential']);
    Route::put('/update-project-credentials/{id}', [CredentialController::class, 'updateProjectCredential']);
    Route::delete('/delete-project-credential/{id}', [CredentialController::class, 'deleteProjectCredential']);

    // HOSTINGS & DOMAINS ROUTES (ADMIN)
    Route::get('/hostings', [HostingController::class, 'index']);
    Route::post('/create-hosting', [HostingController::class, 'store']);
    Route::get('/hosting/{id}', [HostingController::class, 'show']);
    Route::put('/update-hosting/{id}', [HostingController::class, 'update']);
    Route::delete('/delete-hosting/{id}', [HostingController::class, 'destroy']);

    Route::get('/domains', [DomainController::class, 'index']);
    Route::post('/create-domain', [DomainController::class, 'store']);
    Route::get('/domain/{id}', [DomainController::class, 'show']);
    Route::put('/update-domain/{id}', [DomainController::class, 'update']);
    Route::delete('/delete-domain/{id}', [DomainController::class, 'destroy']);
    Route::post('/toggle-staff-hosting-permission/{id}', [StaffController::class, 'toggleHostingPermission']);
    Route::get('/toggle-staff-hosting-permission/{id}', [StaffController::class, 'toggleHostingPermission']);

    //payment related routes
    Route::get('/project-dues', [PaymentController::class, 'indexProjectDues']);
    Route::get('/addon-dues', [PaymentController::class, 'indexAddonDues']);
    Route::post('/record-payment', [PaymentController::class, 'recordPayment']);
    Route::get('/payments/{type}/{id}', [PaymentController::class, 'allPayments']);
    Route::get('/expenses', [PaymentController::class, 'indexExpenses']); // New route for
    Route::get('/all-payments', [PaymentController::class, 'allPaymentsData']); // New route for


    //payout related routes
    //Route::get('/payouts', [PayoutController::class, 'indexPayouts']);
    Route::post('/create-payout', [PayoutController::class, 'storePayout']);
    Route::get('/all-payouts', [PayoutController::class, 'indexPayouts']); // New route for

    //master controller related routes
    Route::put('/update-expense/{id}', [PaymentController::class, 'updateExpense']); // New route for
    Route::post('/create-expense', [PaymentController::class, 'createExpense']); // New route for

    // login details related routes
    Route::get('/all-login-details', [LoginController::class, 'indexLoginDetails']);
    Route::put('/update-login-details/{id}', [LoginController::class, 'updateLoginDetails']); // New route for

    Route::get('/attendance/{month}/{year}', [AttendanceController::class, 'indexAttendance']); // New route for
    //Route::get('/hours-attended/{month}/{year}', [AttendanceController::class, 'hoursAttended']); // New route for

    //task related routes
    Route::post('/save-task-data', [TaskController::class, 'storeTask']);
    Route::get('fetch-tasks/{type}', [TaskController::class, 'fetchTasks']); // New route for
    Route::delete('/delete-task/{id}', [TaskController::class, 'deleteTask']); // New route for
    Route::get('/get-task-data-admin/{id}', [TaskController::class, 'getTaskData']); // New route for
    Route::put('/update-task/{id}', [TaskController::class, 'updateTask']);

    //LEAVES RELATED ROUTES
    Route::get('/fetch-new-leaves', [LeaveController::class, 'indexLeaveRequests']);
    Route::put('/update-leave/{id}', [LeaveController::class, 'updateLeaveRequest']);
    Route::delete('/delete-leave-request/{id}', [LeaveController::class, 'deleteLeaveRequest']);
    Route::get('/fetch-completed-leaves', [LeaveController::class, 'getLeaveData']); // New route for

    // BUSINESS REPORTS ROUTES
    Route::get('/reports/cashflow', [ReportController::class, 'cashflowStatistics']);
    Route::get('/reports/income-statement', [ReportController::class, 'incomeExpenseStatement']);
    Route::get('/reports/balance-sheet', [ReportController::class, 'balanceSheet']);
    Route::get('/reports/project-profitability', [ReportController::class, 'projectProfitability']);
    Route::get('/reports/payroll-analytics', [ReportController::class, 'payrollReport']);
});


Route::post('/staff-login', [StaffAuthController::class, 'staffLogin']);

Route::middleware('auth:staff-api')->group(function () {

    route::get('/staff-dashboard-data/{id}', [StaffController::class, 'staffPersonalDashboardData']); // New route for staff personal dashboard data
    Route::get('/staff-login-punch/{id}/{type}', [AttendanceController::class, 'staffLoginPunch']);
    Route::get('/staff-logout-punch/{id}/{type}', [AttendanceController::class, 'staffLogoutPunch']);
    Route::post('/staff-logout', [StaffAuthController::class, 'staffLogout']);
    Route::get('/fetch-todays-login/{id}', [AttendanceController::class, 'staffTodaysPunch']);
    Route::get('/fetch-attendence-logs/{id}', [AttendanceController::class, 'staffAttencenceLogs']);
    Route::get('/fetch-monthly-attendence-logs/{id}/{month}/{year}', [AttendanceController::class, 'staffMonthlyAttencenceLogs']);

    // kyc related routes
    Route::get('/fetch-staff-kyc-data/{id}', [StaffAuthController::class, 'fetchStaffKycData']);
    Route::post('/update-staff-kyc/{id}', [StaffAuthController::class, 'updateStaffKYC']);

    //profile related routes
    Route::get('/get-staff-profile/{id}', [StaffAuthController::class, 'getStaffProfile']);
    Route::put('/update-staff-profile/{id}', [StaffAuthController::class, 'staffProfile']);
    Route::put('/update-password/{id}', [StaffAuthController::class, 'staffSecurity']);
    Route::post('/save-staff-image/{id}', [StaffAuthController::class, 'saveStaffImage']);

    // salary related routes
    Route::get('/staff-salaries/{id}', [SalaryController::class, 'staffSalary']);
    Route::get('/staff-payouts/{id}', [SalaryController::class, 'staffPayouts']);

    //LEAVE MANAGEMENT RELATED ROUTES
    Route::post('/create-leave-request/{id}', [LeaveController::class, 'applyLeave']);
    Route::get('/load-leaves-data/{id}', [LeaveController::class, 'staffLeavesData']);
    Route::get('/load-staff-leaves/{id}', [LeaveController::class, 'loadStaffLeaves']); // New route for load-staff-leaves
    Route::delete('/delete-leave-request/{id}', [LeaveController::class, 'deleteLeaveRequest']);

    //Task related routes
    Route::get('/fetch-new-tasks/{id}/{type}', [TaskController::class, 'fetchNewTasks']); // New route for
    Route::get('/get-task-data/{id}', [TaskController::class, 'getTaskData']); // New route for
    Route::put('/update-task-staff/{id}', [TaskController::class, 'updateStaffTask']);
    Route::get('/fetch-created-tasks/{id}', [TaskController::class, 'fetchStaffCreatedTasks']); // New route for staff fetch created tasks



    Route::post('/create-my-targets/{id}', [StaffController::class, 'createMyTargets']); // New route for staff create my targets
    Route::get('/fetch-targets/{id}', [StaffController::class, 'fetchTargets']); // New route for staff fetch targets
    Route::delete('/delete-target/{id}', [StaffController::class, 'deleteTarget']); // New route for staff delete target

    // HOSTINGS & DOMAINS ROUTES (STAFF)
    Route::get('/staff-hostings', [HostingController::class, 'index']);
    Route::post('/staff-create-hosting', [HostingController::class, 'store']);
    Route::get('/staff-hosting/{id}', [HostingController::class, 'show']);
    Route::put('/staff-update-hosting/{id}', [HostingController::class, 'update']);
    Route::delete('/staff-delete-hosting/{id}', [HostingController::class, 'destroy']);

    // All members (user_datas)
    Route::get('/all-members', [UserDataController::class, 'index']);
    Route::get('/my-members', [UserDataController::class, 'myMembers']);
    Route::get('/all-members/{id}', [UserDataController::class, 'show']);
    Route::post('/all-members/{id}/add', [UserDataController::class, 'addMember']);
    Route::delete('/all-members/{id}', [UserDataController::class, 'destroy']);

    Route::get('/staff-domains', [DomainController::class, 'index']);
    Route::post('/staff-create-domain', [DomainController::class, 'store']);
    Route::get('/staff-domain/{id}', [DomainController::class, 'show']);
    Route::put('/staff-update-domain/{id}', [DomainController::class, 'update']);
    Route::delete('/staff-delete-domain/{id}', [DomainController::class, 'destroy']);
});
