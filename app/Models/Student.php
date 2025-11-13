<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Student extends Model
{
    use HasFactory, SoftDeletes;
    protected $fillable = [
        'student_number',
        // personal
        'first_name','middle_name','last_name','gender','birthdate','date_of_birth',
        // contact
        'email','phone','home_address',
        // academic
        'major_id','department_id','academic_year_id','enrolled_date','status'
    ];

    // Map legacy major relation to Course to reflect UI change (courses now used)
    public function major() { return $this->belongsTo(\App\Models\Course::class, 'major_id'); }
    public function department() { return $this->belongsTo(Department::class); }
    public function academicYear() { return $this->belongsTo(AcademicYear::class, 'academic_year_id'); }
}
