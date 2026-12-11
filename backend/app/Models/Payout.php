<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Payout extends Model
{

    function bank()
    {
        return $this->belongsTo(Bank::class, 'bank_id');
    }

    function staff()
    {
        return $this->belongsTo(Staff::class, 'staff_id');
    }

    function expense()
    {
        return $this->belongsTo(Expense::class, 'expense_id');
    }
}
