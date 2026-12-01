'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

function Form() {
  const sp = useSearchParams(), raw = sp.get('lanjut') || '/';
  const lanjut = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/';
  const [daftar, setDaftar] = useState(false);
  const [f, setF] = useState({ nama: '', email: '', sandi: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function kirim(e) {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      const r = await fetch(daftar ? '/api/auth/daftar' : '/api/auth/masuk', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Gagal.');
      window.location.href = lanjut;
    } catch (x) { setErr(x.message); }
    setBusy(false);
  }
  return (
    <div className="shell">
      <header className="topbar"><Link href="/" className="logo"><span>C</span>Latihan CPNS</Link></header>
      <form className="card namacard" onSubmit={kirim}>
        <div className="row">
          <button type="button" className={`chip ${!daftar ? 'on' : ''}`} onClick={() => setDaftar(false)}>Masuk</button>
          <button type="button" className={`chip ${daftar ? 'on' : ''}`} onClick={() => setDaftar(true)}>Daftar</button>
        </div>
        <h1 style={{ fontSize: '1.5rem' }}>{daftar ? 'Buat akun' : 'Masuk ke akun'}</h1>
        <p className="sub">Akun menyimpan progres materi, riwayat latihan, dan skor simulasi Anda di semua perangkat.</p>
        {err && <div className="err" role="alert">{err}</div>}
        {daftar && (<><label htmlFor="nama"><b>Nama (tampil di peringkat)</b></label>
          <input id="nama" className="inp" value={f.nama} onChange={set('nama')} maxLength={30} required placeholder="Contoh: Budi S." /></>)}
        <label htmlFor="email"><b>Email</b></label>
        <input id="email" type="email" className="inp" value={f.email} onChange={set('email')} required autoComplete="email" />
        <label htmlFor="sandi"><b>Kata sandi</b></label>
        <input id="sandi" type="password" className="inp" value={f.sandi} onChange={set('sandi')} required minLength={daftar ? 8 : 1}
          autoComplete={daftar ? 'new-password' : 'current-password'} placeholder={daftar ? 'Minimal 8 karakter' : ''} />
        <button className="pri" style={{ marginTop: 16, width: '100%' }} disabled={busy}>{busy ? 'Memproses…' : daftar ? 'Daftar' : 'Masuk'}</button>
      </form>
    </div>
  );
}
export default function Masuk() { return <Suspense fallback={null}><Form /></Suspense>; }
