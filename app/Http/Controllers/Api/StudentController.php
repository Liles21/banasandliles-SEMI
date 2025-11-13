<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Student;

class StudentController extends Controller
{
    public function index(Request $request)
    {
        $q = Student::with(['major','department','academicYear']);

        if($request->has('search')){
            $s = $request->search;
            $q->where(function($w) use ($s){
                $w->where('first_name','like',"%$s%")
                  ->orWhere('last_name','like',"%$s%")
                  ->orWhere('student_number','like',"%$s%");
            });
        }

        // Filter by major_id and/or department_id
        if ($request->filled('major_id')) {
            $q->where('major_id', $request->major_id);
        }

        if ($request->filled('department_id')) {
            $q->where('department_id', $request->department_id);
        }

        return response()->json($q->paginate(20));
    }

    /**
     * List archived (soft-deleted) students.
     */
    public function archived(Request $request)
    {
        $q = Student::onlyTrashed()->with(['major','department','academicYear']);

        if($request->has('search')){
            $s = $request->search;
            $q->where(function($w) use ($s){
                $w->where('first_name','like',"%$s%")
                  ->orWhere('last_name','like',"%$s%")
                  ->orWhere('student_number','like',"%$s%");
            });
        }

        return response()->json($q->paginate(20));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'student_number'    => 'required|unique:students,student_number',
            'first_name'        => 'required|string',
            'last_name'         => 'required|string',
            'middle_name'       => 'nullable|string',
            'gender'            => 'nullable|string',
            'birthdate'         => 'nullable|date',
            'date_of_birth'     => 'nullable|date',
            'email'             => 'nullable|email',
            'phone'             => 'nullable|string',
            'home_address'      => 'nullable|string',
            // Accept course id here (coming from Course management). Do not enforce foreign table check.
            'major_id'          => 'nullable|integer',
            'department_id'     => 'nullable|exists:departments,id',
            'academic_year_id'  => 'nullable|exists:academic_years,id',
            'enrolled_date'     => 'nullable|date',
            'status'            => 'nullable|string',
        ]);
        if (empty($data['birthdate']) && !empty($data['date_of_birth'])) {
            $data['birthdate'] = $data['date_of_birth'];
        }
        unset($data['date_of_birth']);

        $student = Student::create($data);
        return response()->json($student,201);
    }

    public function show(Student $student)
    {
        return response()->json($student->load(['major','department','academicYear']));
    }

    public function update(Request $request, Student $student)
    {
        $data = $request->validate([
            'student_number'    => 'required|unique:students,student_number,'.$student->id,
            'first_name'        => 'required|string',
            'last_name'         => 'required|string',
            'middle_name'       => 'nullable|string',
            'gender'            => 'nullable|string',
            'birthdate'         => 'nullable|date',
            'date_of_birth'     => 'nullable|date',
            'email'             => 'nullable|email',
            'phone'             => 'nullable|string',
            'home_address'      => 'nullable|string',
            // Accept course id here (coming from Course management). Do not enforce foreign table check.
            'major_id'          => 'nullable|integer',
            'department_id'     => 'nullable|exists:departments,id',
            'academic_year_id'  => 'nullable|exists:academic_years,id',
            'enrolled_date'     => 'nullable|date',
            'status'            => 'nullable|string',
        ]);
        if (empty($data['birthdate']) && !empty($data['date_of_birth'])) {
            $data['birthdate'] = $data['date_of_birth'];
        }
        unset($data['date_of_birth']);

        $student->update($data);
        return response()->json($student);
    }

    public function destroy(Student $student)
    {
        // This will soft-delete now that SoftDeletes trait is enabled on the model
        $student->delete();
        return response()->json(['message'=>'Archived']);
    }

    /**
     * Permanently delete a soft-deleted student.
     */
    public function forceDelete($id)
    {
        $student = Student::onlyTrashed()->findOrFail($id);
        $student->forceDelete();
        return response()->json(['message' => 'Permanently deleted']);
    }

    /**
     * Restore a soft-deleted student.
     */
    public function restore($id)
    {
        $student = Student::onlyTrashed()->findOrFail($id);
        $student->restore();
        return response()->json(['message' => 'Restored']);
    }

    /**
     * Explicit archive endpoint (alias for delete) for clarity from frontend.
     */
    public function archive(Student $student)
    {
        $student->delete();
        return response()->json(['message' => 'Archived']);
    }
}
