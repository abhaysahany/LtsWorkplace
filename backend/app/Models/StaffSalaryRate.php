<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StaffSalaryRate extends Model
{
    function staff()
    {
        return $this->belongsTo(Staff::class, 'staff_id');
    }
}
