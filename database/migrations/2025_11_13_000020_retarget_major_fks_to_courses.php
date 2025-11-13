<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Students: change major_id FK from majors -> courses
        if (Schema::hasTable('students') && Schema::hasColumn('students', 'major_id')) {
            Schema::table('students', function (Blueprint $table) {
                // Drop existing foreign key if any
                try { $table->dropForeign(['major_id']); } catch (\Throwable $e) {}
            });
            Schema::table('students', function (Blueprint $table) {
                if (Schema::hasTable('courses')) {
                    $table->foreign('major_id')->references('id')->on('courses')->nullOnDelete();
                }
            });
        }

        // Faculties: change major_id FK from majors -> courses
        if (Schema::hasTable('faculties') && Schema::hasColumn('faculties', 'major_id')) {
            Schema::table('faculties', function (Blueprint $table) {
                try { $table->dropForeign(['major_id']); } catch (\Throwable $e) {}
            });
            Schema::table('faculties', function (Blueprint $table) {
                if (Schema::hasTable('courses')) {
                    $table->foreign('major_id')->references('id')->on('courses')->nullOnDelete();
                }
            });
        }
    }

    public function down(): void
    {
        // Revert back to majors table FKs if present
        if (Schema::hasTable('students') && Schema::hasColumn('students', 'major_id')) {
            Schema::table('students', function (Blueprint $table) {
                try { $table->dropForeign(['major_id']); } catch (\Throwable $e) {}
                if (Schema::hasTable('majors')) {
                    $table->foreign('major_id')->references('id')->on('majors')->nullOnDelete();
                }
            });
        }
        if (Schema::hasTable('faculties') && Schema::hasColumn('faculties', 'major_id')) {
            Schema::table('faculties', function (Blueprint $table) {
                try { $table->dropForeign(['major_id']); } catch (\Throwable $e) {}
                if (Schema::hasTable('majors')) {
                    $table->foreign('major_id')->references('id')->on('majors')->nullOnDelete();
                }
            });
        }
    }
};
