<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BankEntry extends Model
{
    protected $fillable = [
        'bank_id',
        'project_id',
        'staff_id',
        'amount',
        'transaction_type',
        'reference_number',
        'description',
        'status',
        'entry_date'
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'entry_date' => 'datetime',
    ];

    public function bank()
    {
        return $this->belongsTo(Bank::class);
    }

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function staff()
    {
        return $this->belongsTo(Staff::class);
    }
}
