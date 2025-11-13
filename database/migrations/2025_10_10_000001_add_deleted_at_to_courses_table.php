<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('courses', function (Blueprint $table) {
            // add soft deletes column used by Eloquent SoftDeletes trait
            $table->softDeletes();
        });
    }

    public function down()
    {
        Schema::table('courses', function (Blueprint $table) {
            // remove the deleted_at column
            $table->dropSoftDeletes();
        });
    }
};
