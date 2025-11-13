<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DepartmentController;
use App\Http\Controllers\Api\FacultyController;
use App\Http\Controllers\Api\StudentController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\MajorController;
use App\Http\Controllers\Api\AcademicYearController;

// Public
Route::post('/register', [AuthController::class,'register']);
Route::post('/login', [AuthController::class,'login']);

// Dashboard summary (public) - allow viewing an overview without authentication
Route::get('/dashboard-summary', [\App\Http\Controllers\Api\DashboardController::class, 'summary']);

// Protected
Route::middleware('auth:sanctum')->group(function () {
    // Ensure route-model binding params are numeric so words like 'archived' don't match {id}
    Route::pattern('student', '[0-9]+');
    Route::pattern('id', '[0-9]+');
    Route::pattern('department', '[0-9]+');
    Route::pattern('course', '[0-9]+');
    Route::post('/logout',[AuthController::class,'logout']);
    Route::get('/me',[AuthController::class,'me']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);

    // Departments (declare specific routes first to avoid resource binding conflicts)
    Route::get('departments/archived', [DepartmentController::class, 'archived']);
    Route::post('departments/{department}/archive', [DepartmentController::class, 'archive']);
    Route::post('departments/{id}/restore', [DepartmentController::class, 'restore']);
    Route::delete('departments/{id}/force', [DepartmentController::class, 'forceDelete']);
    Route::apiResource('departments', DepartmentController::class);

    // Faculties
    // Faculties (declare specific routes first to avoid resource binding conflicts)
    Route::get('faculties/archived', [FacultyController::class, 'archived']);
    Route::post('faculties/{faculty}/archive', [FacultyController::class, 'archive']);
    Route::post('faculties/{id}/restore', [FacultyController::class, 'restore']);
    Route::delete('faculties/{id}/force', [FacultyController::class, 'forceDelete']);
    Route::apiResource('faculties', FacultyController::class);

    // Students (declare specific routes first to avoid resource binding conflicts)
    Route::get('students/archived', [StudentController::class, 'archived']);
    Route::post('students/{student}/archive', [StudentController::class, 'archive']);
    Route::post('students/{id}/restore', [StudentController::class, 'restore']);
    Route::delete('students/{id}/force', [StudentController::class, 'forceDelete']);
    Route::apiResource('students', StudentController::class);

    // Courses/Majors/AcademicYears (declare specific course routes before resource)
    Route::get('courses/archived', [CourseController::class, 'archived']);
    Route::post('courses/{course}/archive', [CourseController::class, 'archive']);
    Route::post('courses/{id}/restore', [CourseController::class, 'restore']);
    Route::delete('courses/{id}/force', [CourseController::class, 'forceDelete']);
    Route::apiResource('courses', CourseController::class);
    Route::apiResource('majors', MajorController::class);
    // Academic Years - add archived/restore/force routes before resource to avoid binding conflicts
    Route::get('academic-years/archived', [AcademicYearController::class, 'archived']);
    Route::post('academic-years/{academic_year}/archive', [AcademicYearController::class, 'archive']);
    Route::post('academic-years/{id}/restore', [AcademicYearController::class, 'restore']);
    Route::delete('academic-years/{id}/force', [AcademicYearController::class, 'forceDelete']);
    Route::apiResource('academic-years', AcademicYearController::class);

    // Reports (simple endpoints)
    Route::get('reports/students-by-major', [\App\Http\Controllers\Api\ReportController::class,'studentsByMajor']);
    Route::get('reports/faculty-by-department', [\App\Http\Controllers\Api\ReportController::class,'facultyByDepartment']);
    // Detailed report rows
    Route::get('reports/students', [\App\Http\Controllers\Api\ReportController::class,'students']);
    Route::get('reports/faculty', [\App\Http\Controllers\Api\ReportController::class,'faculty']);
});

