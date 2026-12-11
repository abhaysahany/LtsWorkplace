<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Expense extends Model
{
    /**
     * Get all payouts for this expense.
     */
    public function payouts(): MorphMany
    {
        return $this->morphMany(Payout::class, 'payable');
    }
}
