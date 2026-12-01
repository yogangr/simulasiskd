'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

const AMBANG = { twk: 65, tiu: 80, tkp: 166 };
const fmt = (s) => `${Math.floor(s / 60)} mnt ${String(s % 60).padStart(2, '0')} dtk`;

export default function Peringkat() {
  const [rows, setRows] = useState(null);
  const [saya, setSaya] = useState('');
  useEffect(() => {
    try { setSaya((localStorage.getItem('nama-simulasi') || '').toLowerCase()); } catch {}
    fetch('/api/peringkat').then((r) => r.json()).then(setRows).catch(() => setRows([]));
  }, []);
  return (
    <div className="shell">
      <header className="topbar">
        <Link href="/" className="logo"><span>C</span>Latihan CPNS</Link>
        <nav><Link href="/"><button>Latihan</button></Link><Link href="/materi"><button>Materi</button></Link><button className="on">Peringkat</button></nav>
      </header>
      <section className="hero">
        <h1>Peringkat simulasi SKD</h1>
        <p>Urutan berdasarkan skor tertinggi dari simulasi lengkap (110 soal). Bila skor sama, waktu pengerjaan tercepat di atas. Satu nama menampilkan skor terbaiknya.</p>
        <Link href="/"><button className="pri">Ikut simulasi</button></Link>
      </section>
      <div className="card wrap">
        {rows === null && <p className="sub">Memuat peringkat…</p>}
        {rows && rows.length === 0 && <p className="sub" style={{ margin: 0 }}>Belum ada peserta. Selesaikan simulasi SKD untuk jadi yang pertama di papan peringkat.</p>}
        {rows && rows.length > 0 && (
          <table className="tbl">
            <thead><tr><th>#</th><th>Nama</th><th>Skor</th><th>TWK</th><th>TIU</th><th>TKP</th><th>Waktu</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map((r, i) => {
                const lolos = r.skor_twk >= AMBANG.twk && r.skor_tiu >= AMBANG.tiu && r.skor_tkp >= AMBANG.tkp;
                return (
                  <tr key={i} className={r.nama.toLowerCase() === saya ? 'me' : ''}>
                    <td className="rk">{['🥇', '🥈', '🥉'][i] || i + 1}</td>
                    <td><b>{r.nama}</b>{r.nama.toLowerCase() === saya && ' (Anda)'}</td>
                    <td><b>{r.skor}</b> / {r.maks}</td>
                    <td>{r.skor_twk}</td><td>{r.skor_tiu}</td><td>{r.skor_tkp}</td>
                    <td>{fmt(r.detik)}</td>
                    <td><span className="pill" style={{ background: lolos ? 'var(--ok)' : 'var(--mu)' }}>{lolos ? 'Memenuhi ambang' : 'Belum'}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      <footer>Peringkat hanya dari simulasi SKD. Latihan per kategori tidak dihitung.</footer>
    </div>
  );
}
