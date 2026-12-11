# Leave Management System Documentation

## Overview

This leave management system handles staff leave requests, approvals, and balance tracking for the HR management application.

## Database Tables

### 1. `leave_types`

Stores different types of leave available in the organization.

**Columns:**

- `id` - Primary key
- `name` - Leave type name (e.g., Sick Leave, Annual Leave)
- `description` - Description of the leave type
- `default_days` - Default number of days allocated per year
- `is_paid` - Whether it's a paid leave (boolean)
- `requires_approval` - Whether leave requires manager approval (boolean)
- `created_at`, `updated_at` - Timestamps

**Seed Data Includes:**

- Sick Leave (12 days)
- Casual Leave (12 days)
- Annual Leave (20 days)
- Maternity Leave (180 days)
- Paternity Leave (15 days)
- Unpaid Leave (0 days)
- Bereavement Leave (5 days)

### 2. `staff_leave_balances`

Tracks leave balance for each staff member per leave type per year.

**Columns:**

- `id` - Primary key
- `staff_id` - Foreign key to staff table
- `leave_type_id` - Foreign key to leave_types table
- `year` - Financial/calendar year
- `total_days` - Total allocated days
- `used_days` - Days already used
- `remaining_days` - Available days
- `created_at`, `updated_at` - Timestamps

**Unique Constraint:** One balance per staff per leave type per year

### 3. `staff_leaves`

Stores individual leave requests from staff members.

**Columns:**

- `id` - Primary key
- `staff_id` - Foreign key to staff table
- `leave_type_id` - Foreign key to leave_types table
- `start_date` - Leave start date
- `end_date` - Leave end date
- `number_of_days` - Number of working days (excluding weekends)
- `reason` - Reason for leave
- `status` - Status (Pending, Approved, Rejected, Cancelled)
- `approved_by` - Foreign key to staff table (who approved)
- `approval_notes` - Notes from approver
- `approved_at` - Approval timestamp
- `rejected_at` - Rejection timestamp
- `rejection_reason` - Why it was rejected
- `created_at`, `updated_at` - Timestamps

### 4. `leave_adjustments`

Tracks manual adjustments to leave balances (carryover, policy changes, etc.).

**Columns:**

- `id` - Primary key
- `staff_id` - Foreign key to staff table
- `leave_type_id` - Foreign key to leave_types table
- `year` - Year of adjustment
- `adjustment_days` - Positive or negative days
- `reason` - Reason for adjustment (Carryover, Policy Change, etc.)
- `adjusted_by` - Foreign key to staff table (who made adjustment)
- `created_at`, `updated_at` - Timestamps

## Models

### LeaveType

```php
$leaveType->leaveBalances();     // All balances for this type
$leaveType->leaves();             // All leave requests of this type
```

### StaffLeave

```php
$leave->staff();                  // Staff member who requested
$leave->leaveType();              // Type of leave
$leave->approver();               // Staff member who approved
$leave->approve($approvedBy, $notes);  // Approve the leave
$leave->reject($reason);          // Reject the leave
$leave->cancel();                 // Cancel approved leave
```

**Scopes:**

- `pending()` - Get pending leaves
- `approved()` - Get approved leaves
- `betweenDates($start, $end)` - Leaves within date range

### StaffLeaveBalance

```php
$balance->staff();                // Associated staff member
$balance->leaveType();            // Associated leave type
$balance->hasSufficientBalance($daysRequired);  // Check balance
$balance->updateRemainingDays();  // Recalculate remaining
```

**Scopes:**

- `forYear($year)` - Get balances for specific year
- `lowBalance()` - Get balances with < 5 days remaining

### Staff (Relationships Added)

```php
$staff->leaves();                 // All leave requests
$staff->leaveBalances();          // Leave balances
$staff->leaveApprovalsGiven();    // Leaves approved by this staff
$staff->leaveAdjustmentsMade();   // Adjustments made by this staff
$staff->leaveAdjustments();       // Adjustments for this staff
$staff->pendingLeaves();          // Pending leave requests
$staff->approvedLeaves();         // Approved leave requests
```

## Service Class: LeaveManagementService

### Methods

#### 1. Request Leave

```php
$leaveService = new LeaveManagementService();
$leave = $leaveService->requestLeave($staffId, $leaveTypeId, $startDate, $endDate, $reason);
```

- Creates a new leave request
- Validates leave balance
- Returns the created leave record
- Throws exception if balance is insufficient

#### 2. Approve Leave

```php
$leaveService->approveLeave($leaveId, $approvedBy, $notes);
```

- Approves a pending leave
- Updates leave balance
- Records approval details

#### 3. Reject Leave

```php
$leaveService->rejectLeave($leaveId, $reason);
```

- Rejects a pending leave
- Records rejection reason

#### 4. Cancel Leave

```php
$leaveService->cancelLeave($leaveId);
```

- Cancels approved or pending leave
- Refunds used days to balance if approved

#### 5. Initialize Leave Balance

```php
$leaveService->initializeLeaveBalance($staffId, $year);
```

- Sets up leave balances for all leave types
- Called at year start or for new employees

#### 6. Calculate Working Days

```php
$days = $leaveService->calculateWorkingDays($startDate, $endDate);
```

- Calculates working days excluding weekends (Monday-Friday)

#### 7. Get Leave Summary

```php
$summary = $leaveService->getStaffLeaveSummary($staffId, $year);
```

- Returns leave balance summary with percentages

#### 8. Get Pending Approvals

```php
$pendingLeaves = $leaveService->getPendingApprovals();
```

- Returns all pending leave requests for approval

#### 9. Get Leave History

```php
$history = $leaveService->getLeaveHistory($staffId, $year);
```

- Returns leave records for a staff member

#### 10. Check Leave Conflict

```php
$hasConflict = $leaveService->checkLeaveConflict($staffId, $startDate, $endDate);
```

- Checks if staff has overlapping approved leaves

## Usage Examples

### 1. Request Leave

```php
use App\Services\LeaveManagementService;
use App\Models\StaffLeave;

$leaveService = new LeaveManagementService();

try {
    $leave = $leaveService->requestLeave(
        staffId: 1,
        leaveTypeId: 3,  // Annual Leave
        startDate: '2026-05-01',
        endDate: '2026-05-10',
        reason: 'Vacation'
    );

    return response()->json(['message' => 'Leave requested successfully', 'leave' => $leave]);
} catch (\Exception $e) {
    return response()->json(['error' => $e->getMessage()], 400);
}
```

### 2. Approve Leave (Manager/Admin)

```php
try {
    $leaveService->approveLeave(
        leaveId: 1,
        approvedBy: 5,  // Manager ID
        notes: 'Approved by manager'
    );

    return response()->json(['message' => 'Leave approved']);
} catch (\Exception $e) {
    return response()->json(['error' => $e->getMessage()], 400);
}
```

### 3. Get Leave Summary

```php
$summary = $leaveService->getStaffLeaveSummary(staffId: 1, year: 2026);

// Returns:
// [
//     [
//         'leave_type' => 'Sick Leave',
//         'total_days' => 12,
//         'used_days' => 3,
//         'remaining_days' => 9,
//         'percentage_used' => 25.00
//     ],
//     ...
// ]
```

### 4. Initialize Balances for New Year

```php
// Run at the start of each year
$leaveService->initializeLeaveBalance(staffId: 1, year: 2027);
```

## Migration Usage

### Run Migration

```bash
php artisan migrate
```

### Run Seeder (Initialize Leave Types)

```bash
php artisan db:seed --class=LeaveTypeSeeder
```

### Initialize All Staff Balances

```bash
php artisan tinker
```

Then in tinker:

```php
use App\Models\Staff;
use App\Services\LeaveManagementService;

$leaveService = new LeaveManagementService();
Staff::all()->each(fn($staff) => $leaveService->initializeLeaveBalance($staff->id, 2026));
```

## Best Practices

1. **Always check balance before allowing leave requests** - Use the service method which validates automatically
2. **Use working day calculation** - Don't count weekends in leave days
3. **Maintain audit trail** - All approvals and rejections are timestamped
4. **Initialize balances yearly** - Set up leave balances at the start of each year or for new employees
5. **Handle conflicts** - Check for overlapping leaves before approving
6. **Use transactions** - When processing leave approvals that affect multiple records
7. **Track adjustments** - Use the LeaveAdjustment table for any manual changes

## Future Enhancements

- [ ] Bulk import of leave requests
- [ ] Automatic leave renewal at year-end
- [ ] Email notifications for approvals/rejections
- [ ] Integration with calendar/scheduling
- [ ] Leave balance carryover policies
- [ ] Department-wise leave tracking
- [ ] Team view of who's on leave
- [ ] Leave reports and analytics
