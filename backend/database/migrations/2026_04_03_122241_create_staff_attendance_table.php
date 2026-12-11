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
        Schema::create('staff_attendance', function (Blueprint $table) {
            $table->id();
            $table->foreignId('staff_id')->constrained('staff')->onDelete('cascade');
            $table->date('date');
            $table->string('day')->nullable();
            $table->enum('attendance_status', ['Present', 'Absent', 'Half Day'])->default('Present');
            $table->integer('hours_attended')->default(0);
            $table->integer('minutes_attended')->default(0);
            $table->decimal('total_hours', 8, 2)->nullable();
            $table->dateTime('approved_at')->nullable();
            $table->timestamps();
            $table->unique(['staff_id', 'date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('staff_attendance');
    }
};
