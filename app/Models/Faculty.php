<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Faculty extends Model
{
    use HasFactory, SoftDeletes;
    // Allow mass-assignment for all fields used by the Add/Edit Faculty form
    protected $fillable = [
        'user_id',
        // personal
        'first_name', 'middle_name', 'last_name', 'gender', 'date_of_birth', 'birthdate',
        // contact
        'email', 'phone', 'home_address',
        // org
        'department_id', 'major_id', 'faculty_number', 'position',
        // employment
        'hired_date', 'status',
    ];

    public function department() { return $this->belongsTo(Department::class); }
    // Map legacy major relation to Course to reflect UI change (courses now used)
    public function major() { return $this->belongsTo(\App\Models\Course::class, 'major_id'); }
    public function user() { return $this->belongsTo(User::class); }
}
