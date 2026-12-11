<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cloud_files', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->string('type', 50)->default('Files');
            $table->string('size_label', 50)->default('0 MB');
            $table->unsignedBigInteger('size_bytes')->default(0);
            $table->string('icon', 100)->default('ri-file-3-line');
            $table->string('icon_class', 50)->default('icon-fold');
            $table->string('file_path')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cloud_files');
    }
};
