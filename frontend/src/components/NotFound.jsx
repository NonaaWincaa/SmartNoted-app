import React from "react";
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="ds-not-found">
      <div className="ds-not-found-card">
        <span className="ds-not-found-code">404</span>
        <h1>Halaman Tidak Ditemukan</h1>
        <p>URL yang kamu tuju tidak tersedia atau sudah dipindahkan.</p>
        <Link to="/" className="ds-btn ds-btn-primary">
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
