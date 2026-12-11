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
        Schema::create('staff_kyc', function (Blueprint $table) {
            // KYC Personal Details
            $table->foreignId('staff_id')->constrained('staff')->onDelete('cascade');
            // Aadhar Details
            $table->string('aadhar_number')->nullable()->unique();
            $table->string('aadhar_front_image')->nullable();
            $table->string('aadhar_back_image')->nullable();

            // PAN Details
            $table->string('pan_number')->nullable()->unique();

            // Bank Details
            $table->string('bank_name')->nullable();
            $table->string('account_holder_name')->nullable();
            $table->string('bank_account')->nullable()->unique();
            $table->string('ifsc_code')->nullable();
            $table->string('upi_id')->nullable()->unique();

            // KYC Status
            $table->enum('status', ['Pending', 'Approved', 'Rejected', 'Not Started'])->default('Not Started');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('staff', function (Blueprint $table) {
            $table->dropColumn([
                'address',
                'aadhar_number',
                'aadhar_front_image',
                'aadhar_back_image',
                'pan_number',
                'bank_name',
                'account_holder_name',
                'bank_account',
                'ifsc_code',
                'upi_id',
                'kyc_status',
                'kyc_verified_at',
            ]);
        });
    }
};
