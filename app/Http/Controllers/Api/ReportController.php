<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Major;
use App\Models\Department;
use App\Models\Student;
use App\Models\Faculty;

class ReportController extends Controller
{
    public function studentsByMajor()
    {
        $data = Major::withCount('students')->get()->map(function($m){
            return ['major'=>$m->name,'students_count'=>$m->students_count];
        });
        return response()->json($data);
    }

    public function facultyByDepartment()
    {
        $data = Department::withCount('faculties')->get()->map(function($d){
            return ['department'=>$d->name,'faculty_count'=>$d->faculties_count];
        });
        return response()->json($data);
    }

    // Detailed rows: Students
    public function students(Request $request)
    {
        $q = Student::with(['department','major']);
        if ($request->filled('department_id')) {
            $q->where('department_id', $request->integer('department_id'));
        }
        if ($request->filled('course_id')) {
            $q->where('major_id', $request->integer('course_id'));
        }
        $rows = $q->orderBy('last_name')->limit(1000)->get()->map(function($s){
            return [
                'id' => $s->id,
                'student_number' => $s->student_number,
                'name' => trim(($s->first_name.' '.($s->middle_name?($s->middle_name.' '):'').$s->last_name)),
                'gender' => $s->gender,
                'birthdate' => $s->birthdate ?: $s->date_of_birth,
                'phone' => $s->phone,
                'email' => $s->email,
                'home_address' => $s->home_address,
                'department' => optional($s->department)->name,
                'course' => optional($s->major)->title ?: optional($s->major)->name,
                'enrolled_date' => $s->enrolled_date,
                'status' => $s->status ?: 'active',
            ];
        })->values();
        return response()->json($rows);
    }

    // Detailed rows: Faculty
    public function faculty(Request $request)
    {
        $q = Faculty::with(['department','major']);
        if ($request->filled('department_id')) {
            $q->where('department_id', $request->integer('department_id'));
        }
        if ($request->filled('course_id')) {
            $q->where('major_id', $request->integer('course_id'));
        }
        $rows = $q->orderBy('last_name')->limit(1000)->get()->map(function($f){
            return [
                'id' => $f->id,
                'faculty_number' => $f->faculty_number,
                'name' => trim(($f->first_name.' '.($f->middle_name?($f->middle_name.' '):'').$f->last_name)),
                'gender' => $f->gender,
                'birthdate' => $f->birthdate ?: $f->date_of_birth,
                'phone' => $f->phone,
                'email' => $f->email,
                'home_address' => $f->home_address,
                'department' => optional($f->department)->name,
                'course' => optional($f->major)->title ?: optional($f->major)->name,
                'hired_date' => $f->hired_date,
                'status' => $f->status ?: 'active',
            ];
        })->values();
        return response()->json($rows);
    }
}
