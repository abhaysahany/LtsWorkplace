<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProjectPayment extends Model
{
    function bank()
    {
        return $this->belongsTo(Bank::class, 'bank_id');
    }

    function project()
    {
        return $this->belongsTo(Project::class, 'project_id');
    }

    function addon()
    {
        return $this->belongsTo(Addon::class, 'addon_id');
    }
}
