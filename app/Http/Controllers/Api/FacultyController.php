<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Faculty;

class FacultyController extends Controller
{
    public function index()
    {
        // Temporary debug logging: record incoming Authorization header and authenticated user
        try {
            $authHeader = request()->header('Authorization');
            \Log::info('FacultyController@index called', ['auth_header' => $authHeader, 'user_id' => auth()->id()]);
        } catch (\Exception $e) {
            // ignore logging errors
        }

        $q = Faculty::with(['department','major']);
        if (request()->filled('department_id')) {
            $q->where('department_id', request()->department_id);
        }
        if (request()->filled('major_id')) {
            $q->where('major_id', request()->major_id);
        }

        if (request()->filled('search')) {
            $s = request()->search;
            $q->where(function($w) use ($s){
                $w->where('first_name','like',"%$s%")
                  ->orWhere('last_name','like',"%$s%")
                  ->orWhere('email','like',"%$s%");
            });
        }

        return response()->json($q->paginate(20));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            // required
            'first_name' => 'required|string',
            'last_name'  => 'required|string',
            // Allow duplicate emails per request
            'email'      => 'required|email',
            // optional personal
            'middle_name'   => 'nullable|string',
            'gender'        => 'nullable|string',
            'date_of_birth' => 'nullable|date',
            'birthdate'     => 'nullable|date',
            // contact
            'phone'        => 'nullable|string',
            'home_address' => 'nullable|string',
            // org
            'department_id'  => 'nullable|exists:departments,id',
            'major_id'       => 'nullable|integer',
            'faculty_number' => 'nullable|string',
            'position'       => 'nullable|string',
            // employment
            'hired_date' => 'nullable|date',
            'status'     => 'nullable|string',
        ]);

        // normalize DOB naming
        if (empty($data['date_of_birth']) && !empty($data['birthdate'])) {
            $data['date_of_birth'] = $data['birthdate'];
        }
        unset($data['birthdate']);

        $faculty = Faculty::create($data);
        return response()->json($faculty,201);
    }

    public function show(Faculty $faculty)
    {
        return response()->json($faculty->load(['department','major']));
    }

    public function update(Request $request, Faculty $faculty)
    {
        $data = $request->validate([
            // required
            'first_name' => 'required|string',
            'last_name'  => 'required|string',
            // Allow duplicate emails per request
            'email'      => 'required|email',
            // optional personal
            'middle_name'   => 'nullable|string',
            'gender'        => 'nullable|string',
            'date_of_birth' => 'nullable|date',
            'birthdate'     => 'nullable|date',
            // contact
            'phone'        => 'nullable|string',
            'home_address' => 'nullable|string',
            // org
            'department_id'  => 'nullable|exists:departments,id',
            'major_id'       => 'nullable|integer',
            'faculty_number' => 'nullable|string',
            'position'       => 'nullable|string',
            // employment
            'hired_date' => 'nullable|date',
            'status'     => 'nullable|string',
        ]);

        if (empty($data['date_of_birth']) && !empty($data['birthdate'])) {
            $data['date_of_birth'] = $data['birthdate'];
        }
        unset($data['birthdate']);

        $faculty->update($data);
        return response()->json($faculty);
    }

    public function destroy(Faculty $faculty)
    {
        $faculty->delete();
        return response()->json(['message'=>'Deleted']);
    }

    // Return paginated archived (soft-deleted) faculties
    public function archived(Request $request)
    {
        return response()->json(Faculty::onlyTrashed()->with('department')->paginate(20));
    }

    // Soft-delete (archive) a faculty via model binding
    public function archive(Faculty $faculty)
    {
        $faculty->delete();
        return response()->json(['message' => 'Archived']);
    }

    // Restore a soft-deleted faculty by id
    public function restore($id)
    {
        $faculty = Faculty::onlyTrashed()->findOrFail($id);
        $faculty->restore();
        return response()->json(['message' => 'Restored']);
    }

    // Permanently delete a soft-deleted faculty
    public function forceDelete($id)
    {
        $faculty = Faculty::onlyTrashed()->findOrFail($id);
        $faculty->forceDelete();
        return response()->json(['message' => 'Permanently deleted']);
    }
}
