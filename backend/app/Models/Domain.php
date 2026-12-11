<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Domain extends Model
{
    use HasFactory;

    protected $table = 'domains';

    protected $fillable = [
        'name',
        'hosting_id',
        'hosting_name',
        'project_id',
        'project_name',
        'buy_date',
        'expiry_date',
        'registrar',
        'status',
        'notes',
    ];

    protected $casts = [
        'buy_date' => 'date',
        'expiry_date' => 'date',
    ];

    public function hosting()
    {
        return $this->belongsTo(Hosting::class, 'hosting_id');
    }

    public function project()
    {
        return $this->belongsTo(Project::class, 'project_id');
    }
}
