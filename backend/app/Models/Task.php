<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    public function staff()
    {
        return $this->belongsTo(Staff::class);
    }

    public function creater()
    {
        return $this->belongsTo(Staff::class);
    }

    function project()
    {
        return $this->belongsTo(Project::class);
    }
}
