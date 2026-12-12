<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserData extends Model
{
    // Laravel would guess "user_data", the real table is "user_datas"
    protected $table = 'user_datas';

    protected $casts = [
        'added_by' => 'array',
    ];

    // Never send sensitive columns to the member panel
    protected $hidden = [
        'password',
        'remember_token',
        'api_token',
        'token',
        'transaction_password',
        'txn_password',
        'pin',
    ];
}
