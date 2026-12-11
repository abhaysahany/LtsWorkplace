<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Credentail extends Model
{
    protected $fillable = [
        'project_id',
        'username',
        'password',
        'notes',
    ];

    public function project()
    {
        return $this->belongsTo(Project::class);
    }
}
