'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
export default function Akun() {
  const [u, setU] = useState(undefined);
  const path = usePathname();
  useEffect(() => { fetch('/api/auth/saya').then((r) => r.json()).then((d) => setU(d.user)).catch(() => setU(null)); }, []);
  async function keluar() { await fetch('/api/auth/keluar', { method: 'POST' }); window.location.href = '/'; }
  if (u === undefined) return null;
  return u
    ? <div className="akun"><span>Halo, <b>{u.nama}</b></span><button onClick={keluar}>Keluar</button></div>
    : <div className="akun"><a href={`/masuk?lanjut=${encodeURIComponent(path || '/')}`}><button className="pri">Masuk / Daftar</button></a></div>;
}
