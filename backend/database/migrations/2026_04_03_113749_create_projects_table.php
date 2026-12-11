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
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('domain')->nullable();
            $table->decimal('amount', 10, 2);
            $table->decimal('balance', 10, 2);
            $table->string('givenBy')->nullable();
            $table->string('project_type')->nullable();
            $table->string('technology')->nullable();
            $table->string('auth_type')->nullable();
            $table->string('deposit_type')->nullable();
            $table->string('withdrawal_type')->nullable();
            $table->string('theme')->nullable();
            $table->string('admin_theme')->nullable();
            $table->text('perticular')->nullable();
            $table->date('start_date');
            $table->date('end_date')->nullable();
            $table->enum('status', ['Open', 'Tested', 'Given', 'Completed'])->default('Open');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
