<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Major;
use App\Models\Student;

class MajorSeeder extends Seeder
{
    public function run()
    {
        $majors = [
            'Computer Science',
            'Information Technology',
            'Business Administration',
            'Psychology',
            'Biology',
            'Education'
        ];

        foreach ($majors as $name) {
            Major::updateOrCreate(['name' => $name], ['name' => $name]);
        }

        // Assign majors randomly to students that don't have one yet
        $majorIds = Major::pluck('id')->toArray();
        if (!empty($majorIds)) {
            Student::whereNull('major_id')->chunkById(100, function ($students) use ($majorIds) {
                foreach ($students as $student) {
                    $student->major_id = $majorIds[array_rand($majorIds)];
                    $student->save();
                }
            });
        }
    }
}
