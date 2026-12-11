<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('staff', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('userid')->unique();
            $table->string('email')->unique();
            $table->string('mobile')->nullable();
            $table->string('password');
            $table->string('place');
            $table->string('department');
            $table->enum('employment_type', ['Full Time', 'Part Time', 'Intern'])->default('full_time');
            $table->decimal('salary', 12, 2)->default(0);
            $table->date('hire_date');
            $table->enum('status', ['Active', 'Inactive', 'Left'])->default('Active');
            $table->text('skills')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('staff');
    }
};
