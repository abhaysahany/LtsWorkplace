<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StaffLeave extends Model
{
    use HasFactory;

    protected $table = 'staff_leaves';

    protected $fillable = [
        'staff_id',
        'leave_type_id',
        'start_date',
        'end_date',
        'number_of_days',
        'reason',
        'status',
        'approved_by',
        'approval_notes',
        'approved_at',
        'rejected_at',
        'rejection_reason',
    ];

    protected $dates = [
        'start_date',
        'end_date',
        'approved_at',
        'rejected_at',
        'created_at',
        'updated_at',
    ];

    /**
     * Get the staff member associated with this leave
     */
    public function staff()
    {
        return $this->belongsTo(Staff::class);
    }

    /**
     * Get the leave type
     */
   

    /**
     * Get the staff member who approved this leave
     */
    public function approver()
    {
        return $this->belongsTo(Staff::class, 'approved_by');
    }

    /**
     * Approve the leave request
     */
    public function approve($approvedBy, $notes = null)
    {
        $this->update([
            'status' => 'Approved',
            'approved_by' => $approvedBy,
            'approval_notes' => $notes,
            'approved_at' => now(),
        ]);

        return $this;
    }

    /**
     * Reject the leave request
     */
    public function reject($reason)
    {
        $this->update([
            'status' => 'Rejected',
            'rejected_at' => now(),
            'rejection_reason' => $reason,
        ]);

        return $this;
    }



    /**
     * Scope: Get pending leaves
     */
    public function scopePending($query)
    {
        return $query->where('status', 'Pending');
    }

    /**
     * Scope: Get approved leaves
     */
    public function scopeApproved($query)
    {
        return $query->where('status', 'Approved');
    }

    /**
     * Scope: Get leaves for a specific date range
     */
    public function scopeBetweenDates($query, $startDate, $endDate)
    {
        return $query->whereBetween('start_date', [$startDate, $endDate])
            ->orWhereBetween('end_date', [$startDate, $endDate]);
    }
}
