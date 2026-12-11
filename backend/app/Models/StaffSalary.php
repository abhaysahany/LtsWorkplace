<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class StaffSalary extends Model
{
    /**
     * Get all payouts for this staff salary.
     */
    public function payouts(): MorphMany
    {
        return $this->morphMany(Payout::class, 'payable');
    }

    public function staff()
    {
        return $this->belongsTo(Staff::class, 'staff_id');
    }
}
