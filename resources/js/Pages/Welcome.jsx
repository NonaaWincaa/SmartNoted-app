import React from 'react';
import { Head } from '@inertiajs/react';

export default function Welcome() {
    return (
        <>
            <Head title="Smart Noted" />
            <div style={{ padding: '2rem', fontFamily: 'Poppins, sans-serif' }}>
                <h1>Smart Noted - Laravel + Inertia + React</h1>
                <p>Integrasi Laravel, Inertia.js, ReactJS, dan Vite berhasil disiapkan.</p>
            </div>
        </>
    );
}
