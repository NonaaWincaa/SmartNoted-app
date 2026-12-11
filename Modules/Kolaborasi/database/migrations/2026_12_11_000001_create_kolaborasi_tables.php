<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kolaborasi_rooms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->string('meeting_code', 32)->unique();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('kolaborasi_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('room_id')->nullable()->constrained('kolaborasi_rooms')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('sender_name');
            $table->string('sender_initial', 5);
            $table->string('avatar_color', 20)->default('#6366f1');
            $table->text('message');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kolaborasi_messages');
        Schema::dropIfExists('kolaborasi_rooms');
    }
};
