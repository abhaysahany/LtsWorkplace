<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    protected $fillable = [
        'name',
        'domain',
        'amount',
        'balance',
        'givenBy',
        'project_type',
        'technology',
        'auth_type',
        'deposit_type',
        'withdrawal_type',
        'theme',
        'admin_theme',
        'perticular',
        'start_date',
        'end_date',
        'status',
    ];

    function addons()
    {
        return $this->hasMany(Addon::class);
    }

    function credential()
    {
        return $this->hasOne(Credentail::class);
    }

    function payments()
    {
        return $this->hasMany(ProjectPayment::class);
    }
}
