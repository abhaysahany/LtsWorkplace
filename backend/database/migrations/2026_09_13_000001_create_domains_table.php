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
        if (!Schema::hasTable('domains')) {
            Schema::create('domains', function (Blueprint $table) {
                $table->id();
                $table->string('name'); // Domain Name (e.g. example.com)
                $table->unsignedBigInteger('hosting_id')->nullable(); // Associated Hosting ID
                $table->string('hosting_name')->nullable(); // Direct Hosting Name fallback
                $table->unsignedBigInteger('project_id')->nullable(); // Associated Project ID
                $table->string('project_name')->nullable(); // Domain Project Name
                $table->date('buy_date')->nullable(); // Domain Buy Date
                $table->date('expiry_date')->nullable(); // Domain Expiry Date
                $table->string('registrar')->nullable(); // Registrar (GoDaddy, Namecheap, Cloudflare, etc.)
                $table->string('status')->default('Active'); // Active, Expiring Soon, Expired, Transferred
                $table->text('notes')->nullable();
                $table->timestamps();

                $table->foreign('hosting_id')->references('id')->on('hostings')->onDelete('set null');
                $table->foreign('project_id')->references('id')->on('projects')->onDelete('set null');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('domains');
    }
};
