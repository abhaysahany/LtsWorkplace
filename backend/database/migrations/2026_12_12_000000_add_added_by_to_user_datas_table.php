<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('user_datas', 'added_by')) {
            Schema::table('user_datas', function (Blueprint $table) {
                // JSON array of staff ids who added this member
                $table->json('added_by')->nullable();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('user_datas', 'added_by')) {
            Schema::table('user_datas', function (Blueprint $table) {
                $table->dropColumn('added_by');
            });
        }
    }
};
