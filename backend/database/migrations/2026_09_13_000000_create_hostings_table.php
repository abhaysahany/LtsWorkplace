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
        if (!Schema::hasTable('hostings')) {
            Schema::create('hostings', function (Blueprint $table) {
                $table->id();
                $table->string('name'); // Hosting Name
                $table->string('login_type')->nullable(); // Login Type: By Email, By Password, cPanel, etc.
                $table->string('email')->nullable(); // Email
                $table->string('password')->nullable(); // Password
                $table->date('buy_date')->nullable(); // Hosting Buy Date
                $table->date('expiry_date')->nullable(); // Hosting Expiry Date
                $table->string('provider')->nullable(); // e.g. Hostinger, AWS, DigitalOcean, GoDaddy
                $table->string('url')->nullable(); // Panel/Server IP/URL
                $table->string('status')->default('Active'); // Active, Expired, Suspended
                $table->text('notes')->nullable();
                $table->timestamps();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('hostings');
    }
};
