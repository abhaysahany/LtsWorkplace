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
        Schema::create('payouts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('staff_id')->nullable()->constrained()->onDelete('cascade'); // Creates payable_type and payable_id columns
            $table->foreignId('expense_id')->nullable()->constrained()->onDelete('cascade'); // Creates payable_type and payable_id columns
            $table->foreignId('bank_id')->nullable()->constrained('banks')->onDelete('set null');
            $table->decimal('amount', 12, 2);
            $table->enum('payout_type', ['Salary', 'Expense'])->default('Salary');
            $table->enum('payment_method', ['Bank', 'Cash',  'Other'])->default('Bank');
            $table->enum('status', ['Pending', 'Processing', 'Completed', 'Failed', 'Cancelled'])->default('Pending');
            $table->dateTime('paid_date')->nullable();
            $table->string('transaction_reference')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            // Add indexes for better query performance
            $table->index('status');
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payouts');
    }
};
