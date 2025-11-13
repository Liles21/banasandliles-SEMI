<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('students')) return;

        Schema::table('students', function (Blueprint $table) {
            if (!Schema::hasColumn('students', 'middle_name')) {
                $table->string('middle_name')->nullable()->after('first_name');
            }
            if (!Schema::hasColumn('students', 'gender')) {
                $table->string('gender')->nullable()->after('last_name');
            }
            if (!Schema::hasColumn('students', 'birthdate')) {
                $table->date('birthdate')->nullable()->after('gender');
            }
            if (!Schema::hasColumn('students', 'phone')) {
                $table->string('phone')->nullable()->after('email');
            }
            if (!Schema::hasColumn('students', 'home_address')) {
                $table->string('home_address')->nullable()->after('phone');
            }
            if (!Schema::hasColumn('students', 'enrolled_date')) {
                $table->date('enrolled_date')->nullable()->after('academic_year_id');
            }
            if (!Schema::hasColumn('students', 'status')) {
                $table->string('status')->default('active')->after('enrolled_date');
            }
            if (!Schema::hasColumn('students', 'deleted_at')) {
                $table->softDeletes();
            }
        });
    }

    public function down(): void
    {
        if (!Schema::hasTable('students')) return;
        Schema::table('students', function (Blueprint $table) {
            foreach (['middle_name','gender','birthdate','phone','home_address','enrolled_date','status'] as $col) {
                if (Schema::hasColumn('students', $col)) {
                    $table->dropColumn($col);
                }
            }
            if (Schema::hasColumn('students', 'deleted_at')) {
                $table->dropSoftDeletes();
            }
        });
    }
};
