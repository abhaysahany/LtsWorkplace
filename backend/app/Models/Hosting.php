<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Hosting extends Model
{
    use HasFactory;

    protected $table = 'hostings';

    protected $fillable = [
        'name',
        'login_type',
        'email',
        'password',
        'buy_date',
        'expiry_date',
        'provider',
        'url',
        'status',
        'notes',
    ];

    protected $casts = [
        'buy_date' => 'date',
        'expiry_date' => 'date',
    ];

    public function domains()
    {
        return $this->hasMany(Domain::class, 'hosting_id');
    }
}
