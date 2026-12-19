<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validasi dan sanitasi plain text untuk pengiriman pesan admin.
 */
class StoreAnnouncementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null && $this->user()->role === 'admin';
    }

    protected function prepareForValidation(): void
    {
        $title = $this->has('title') ? $this->sanitizePlainText($this->input('title')) : null;
        $body = $this->has('body') ? $this->sanitizePlainText($this->input('body')) : null;

        $payload = [];
        if ($title !== null) {
            $payload['title'] = $title;
        }
        if ($body !== null) {
            $payload['body'] = $body;
        }

        if ($this->input('audience') === 'all') {
            $payload['audience_value'] = null;
        }

        if (! empty($payload)) {
            $this->merge($payload);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $audience = $this->input('audience');

        $valueItemRules = match ($audience) {
            'role' => ['required', 'string', Rule::in(['user', 'admin'])],
            'users' => ['required', 'integer', 'distinct', Rule::exists('users', 'id')],
            default => [],
        };

        return [
            'type' => ['required', 'string', Rule::in(['pengumuman', 'pemberitahuan', 'saran'])],
            'title' => ['required', 'string', 'max:120'],
            'body' => ['required', 'string', 'max:1000'],
            'level' => ['required', 'string', Rule::in(['info', 'penting'])],
            'audience' => ['required', 'string', Rule::in(['all', 'role', 'users'])],
            'audience_value' => [
                Rule::requiredIf(in_array($audience, ['role', 'users'], true)),
                'nullable',
                'array',
                Rule::when(in_array($audience, ['role', 'users'], true), ['min:1', 'max:500']),
            ],
            'audience_value.*' => $valueItemRules,
            'expires_at' => ['nullable', 'date', 'after:now'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'type.in' => 'Jenis pesan harus pengumuman, pemberitahuan, atau saran.',
            'title.required' => 'Judul pesan wajib diisi.',
            'title.max' => 'Judul pesan maksimal 120 karakter.',
            'body.required' => 'Isi pesan wajib diisi.',
            'body.max' => 'Isi pesan maksimal 1000 karakter.',
            'level.in' => 'Tingkat pesan harus info atau penting.',
            'audience.in' => 'Target penerima tidak valid.',
            'audience_value.required' => 'Pilih minimal satu target penerima.',
            'audience_value.min' => 'Pilih minimal satu target penerima.',
            'expires_at.after' => 'Waktu kedaluwarsa harus di masa depan.',
        ];
    }

    private function sanitizePlainText(mixed $value): string
    {
        if (! is_string($value)) {
            return '';
        }

        // Buang isi tag script/style agar teks berbahaya tidak ikut tersisa
        $clean = preg_replace('/<(script|style)\b[^>]*>.*?<\/\1>/is', '', $value) ?? '';
        $clean = strip_tags($clean);
        $clean = str_replace("\0", '', $clean);

        return trim($clean);
    }
}
