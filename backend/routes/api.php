<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\EmployeeController;

Route::apiResource('employees', EmployeeController::class);
