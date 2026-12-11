<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Addon extends Model
{
    function projects()
    {
        return $this->belongsTo(Project::class, 'project_id');
    }
}
