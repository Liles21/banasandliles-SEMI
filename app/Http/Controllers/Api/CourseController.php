<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Course;

class CourseController extends Controller
{
    public function index(Request $request)
    {
        $q = Course::with('department')->orderBy('code');
        if ($request->filled('department_id')) {
            $q->where('department_id', $request->department_id);
        }
        return response()->json($q->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'code' => 'required|string|unique:courses,code',
            'title' => 'required|string|max:255',
            'department_id' => 'nullable|exists:departments,id',
        ]);

        $course = Course::create($data);
        return response()->json($course, 201);
    }

    public function show(Course $course)
    {
        return response()->json($course->load('department'));
    }

    public function update(Request $request, Course $course)
    {
        $data = $request->validate([
            'code' => 'required|string|unique:courses,code,' . $course->id,
            'title' => 'required|string|max:255',
            'department_id' => 'nullable|exists:departments,id',
        ]);

        $course->update($data);
        return response()->json($course);
    }

    public function destroy(Course $course)
    {
        $course->delete();
        return response()->json(['message' => 'Archived']);
    }

    public function archived(Request $request)
    {
        $q = Course::onlyTrashed()->with('department');
        return response()->json($q->get());
    }

    public function restore($id)
    {
        $course = Course::onlyTrashed()->findOrFail($id);
        $course->restore();
        return response()->json(['message' => 'Restored']);
    }

    public function forceDelete($id)
    {
        $course = Course::onlyTrashed()->findOrFail($id);
        $course->forceDelete();
        return response()->json(['message' => 'Permanently deleted']);
    }

    public function archive(Course $course)
    {
        $course->delete();
        return response()->json(['message' => 'Archived']);
    }
}
