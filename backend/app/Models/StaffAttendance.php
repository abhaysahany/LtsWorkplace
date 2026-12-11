<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StaffAttendance extends Model
{
    protected $table = 'staff_attendances';
    
    public function staff()
    {
        return $this->belongsTo(Staff::class, 'staff_id');
    }
}
