<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Staff extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, HasApiTokens;


    protected $table = 'staffs';

    protected $fillable = [
        'name',
        'userid',
        'email',
        'mobile',
        'password',
        'place',
        'department',
        'employment_type',
        'salary',
        'hire_date',
        'status',
        'skills',
        'image',
        'address',
        'aadhar_number',
        'aadhar_front_image',
        'aadhar_back_image',
        'pan_number',
        'bank_name',
        'account_holder_name',
        'bank_account',
        'ifsc_code',
        'upi_id',
        'kyc_status',
        'kyc_verified_at',
        'can_manage_projects',
        'can_manage_hostings',
        'permissions',
    ];

    protected $casts = [
        'can_manage_projects' => 'boolean',
        'can_manage_hostings' => 'boolean',
        'permissions' => 'array',
    ];

    public function hasPermission($permissionKey)
    {
        if ($this->department === 'Admin' || $this->department === 'Management') {
            return true;
        }
        if ($permissionKey === 'can_manage_projects' && $this->can_manage_projects) {
            return true;
        }
        if ($permissionKey === 'can_manage_hostings' && $this->can_manage_hostings) {
            return true;
        }
        $perms = $this->permissions ?? [];
        return !empty($perms[$permissionKey]);
    }

    protected $appends = ['staff_small_image'];

    function getStaffSmallImageAttribute()
    {
        if ($this->image == '') {
            return "";
        }

        return asset('uploads/staff/small/' . $this->image);
    }

    /**
     * Get all leave requests for this staff member
     */
    public function leaves()
    {
        return $this->hasMany(StaffLeave::class);
    }



    /**
     * Get all leave approvals made by this staff member
     */
    public function leaveApprovalsGiven()
    {
        return $this->hasMany(StaffLeave::class, 'approved_by');
    }

    /**
     * Get pending leave requests
     */
    public function pendingLeaves()
    {
        return $this->leaves()->where('status', 'Pending');
    }

    /**
     * Get approved leave requests
     */
    public function approvedLeaves()
    {
        return $this->leaves()->where('status', 'Approved');
    }

    public function staffkyc()
    {
        return $this->hasOne(StaffKyc::class, 'staff_id');
    }
}
