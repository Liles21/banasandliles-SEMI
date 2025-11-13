<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('faculties')) {
            // If table doesn't exist, nothing to alter; avoid failing deployment
            return;
        }

        Schema::table('faculties', function (Blueprint $table) {
            if (!Schema::hasColumn('faculties', 'middle_name')) {
                $table->string('middle_name')->nullable()->after('first_name');
            }
            if (!Schema::hasColumn('faculties', 'gender')) {
                $table->string('gender')->nullable()->after('last_name');
            }
            // store canonical field as date_of_birth; controller normalizes birthdate -> date_of_birth
            if (!Schema::hasColumn('faculties', 'date_of_birth')) {
                $table->date('date_of_birth')->nullable()->after('gender');
            }
            if (!Schema::hasColumn('faculties', 'home_address')) {
                $table->string('home_address')->nullable()->after('phone');
            }
            if (!Schema::hasColumn('faculties', 'faculty_number')) {
                $table->string('faculty_number')->nullable()->after('email');
            }
            if (!Schema::hasColumn('faculties', 'position')) {
                $table->string('position')->nullable()->after('major_id');
            }
            if (!Schema::hasColumn('faculties', 'hired_date')) {
                $table->date('hired_date')->nullable()->after('position');
            }
            if (!Schema::hasColumn('faculties', 'status')) {
                $table->string('status')->default('active')->after('hired_date');
            }
            if (!Schema::hasColumn('faculties', 'major_id')) {
                $table->unsignedBigInteger('major_id')->nullable()->after('department_id');
                // Only add FK if majors table exists
                if (Schema::hasTable('majors')) {
                    $table->foreign('major_id')->references('id')->on('majors')->nullOnDelete();
                }
            }
            if (!Schema::hasColumn('faculties', 'deleted_at')) {
                $table->softDeletes();
            }
        });
    }

    public function down(): void
    {
        if (!Schema::hasTable('faculties')) return;
        Schema::table('faculties', function (Blueprint $table) {
            // Drop FKs first where applicable
            if (Schema::hasColumn('faculties', 'major_id')) {
                try { $table->dropForeign(['major_id']); } catch (\Throwable $e) {}
            }
            foreach (['middle_name','gender','date_of_birth','home_address','faculty_number','position','hired_date','status','major_id'] as $col) {
                if (Schema::hasColumn('faculties', $col)) {
                    $table->dropColumn($col);
                }
            }
            if (Schema::hasColumn('faculties', 'deleted_at')) {
                $table->dropSoftDeletes();
            }
        });
    }
};
