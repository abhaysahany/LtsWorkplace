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
        Schema::create('project_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
            $table->decimal('amount', 15, 2);
            $table->decimal('balance', 15, 2);
            $table->enum('payment_method', ['bank_transfer', 'cash'])->default('bank_transfer');
            $table->string('payment_reference')->nullable();
            $table->text('description')->nullable();
            $table->enum('payment_status', ['Pending', 'Completed'])->default('Pending');
            $table->timestamp('payment_date')->nullable();
            $table->foreignId('bank_id')->nullable()->constrained('banks')->onDelete('set null');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('project_payments');
    }
};
