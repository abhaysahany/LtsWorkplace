<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Bank extends Model
{
    protected $appends = ['bank_small_image'];

    function getBankSmallImageAttribute()
    {
        if ($this->qr_code) {
            return asset('uploads/bank/small/' . $this->qr_code);
        }
        return null;
    }

    public function entries()
    {
        return $this->hasMany(BankEntry::class);
    }
}
