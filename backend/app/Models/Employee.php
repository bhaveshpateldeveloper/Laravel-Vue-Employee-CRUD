<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

final class Employee extends Model
{
    /** @var array<int, string> */
    protected $fillable = [
        'first_name',
        'last_name',
        'email',
        'phone',
        'department',
        'role',
        'status',
        'hire_date',
    ];

    /** @var array<string, string> */
    protected $casts = [
        'hire_date' => 'date:Y-m-d',
    ];
}
