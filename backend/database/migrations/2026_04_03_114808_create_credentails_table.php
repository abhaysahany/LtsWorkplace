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
        Schema::create('credentails', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->onDelete('cascade');
            $table->string('email');
            $table->string('email_password')->nullable();
            $table->string('hosting_password')->nullable();
            $table->string('hosting')->nullable();
            $table->string('login_type')->nullable();
            $table->string('gateway')->nullable();
            $table->string('gateway_email')->nullable();
            $table->string('gateway_password')->nullable();
            $table->string('wallet_address')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('credentails');
    }
};
