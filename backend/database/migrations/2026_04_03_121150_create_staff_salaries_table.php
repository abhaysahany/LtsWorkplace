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
        Schema::create('staff_salaries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('staff_id')->constrained('staff')->onDelete('cascade');
            $table->string('month');
            $table->string('year');
            $table->decimal('total_hours_month', 8, 2);
            $table->decimal('hourly_rate_base', 10, 2);
            $table->decimal('overtime_hours', 8, 2)->default(0);
            $table->decimal('overtime_hourly_rate', 10, 2)->nullable();
            $table->decimal('base_salary', 12, 2);
            $table->decimal('overtime_salary', 12, 2)->default(0);
            $table->decimal('total_salary', 12, 2);
            $table->decimal('deductions', 12, 2)->nullable();
            $table->decimal('bonuses', 12, 2)->nullable();
            $table->decimal('net_salary', 12, 2);
            $table->enum('status', ['draft', 'submitted', 'approved', 'paid'])->default('draft');
            $table->text('notes')->nullable();
            $table->date('payment_date')->nullable();
            $table->timestamps();
            $table->unique(['staff_id', 'month', 'year']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('staff_salaries');
    }
};
