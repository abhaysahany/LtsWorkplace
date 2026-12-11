<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StaffTimeLog extends Model
{
    function staff()
    {
        return $this->belongsTo(Staff::class, 'staff_id');
    }
}
