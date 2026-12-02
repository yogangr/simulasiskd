'use client';
import { useState } from 'react';
import Link from 'next/link';
import Akun from '@/components/Akun';
import { INSTANSI, NASIONAL, SUMBER } from '@/data/instansi';

const AMBANG = { twk: 65, tiu: 80, tkp: 166 };
const MAKS = { twk: 150, tiu: 175, tkp: 225 };
const LABEL = { twk: 'TWK', tiu: 'TIU', tkp: 'TKP' };
const pos = (v) => Math.max(0, Math.min(100, ((v - 280) / 200) * 100));

export default function Peluang() {
  const [f, setF] = useState({ twk: '', tiu: '', tkp: '' });
  const [cari, setCari] = useState('');
  const [urut, setUrut] = useState('m');
  const [info, setInfo] = useState('');
  const v = (k) => Math.max(0, Math.min(Number(f[k]) || 0, MAKS[k]));
  const total = v('twk') + v('tiu') + v('tkp');
  const ada = Object.values(f).some((x) => x !== '');
  const kurang = ['twk', 'tiu', 'tkp'].filter((k) => v(k) < AMBANG[k]);

  async function pakaiSimulasi() {
    setInfo('');
    try {
      const r = await fetch('/api/skor-terakhir'), d = await r.json();
      if (!r.ok) return setInfo(d.error || 'Gagal mengambil skor.');
      setF({ twk: String(d.twk), tiu: String(d.tiu), tkp: String(d.tkp) });
    } catch { setInfo('Gagal mengambil skor.'); }
  }
  const status = (m) => (total >= m ? ['Di atas nilai tengah', 's-ok'] : total >= m - 15 ? ['Mendekati nilai tengah', 's-mid'] : ['Di bawah nilai tengah', 's-no']);
  const daftar = INSTANSI.filter((x) => x.n.toLowerCase().includes(cari.toLowerCase()))
    .sort((a, b) => (urut === 'f' ? b.f - a.f : urut === 'n' ? a.n.localeCompare(b.n) : a.m - b.m));
  const diAtas = INSTANSI.filter((x) => total >= x.m).length;

  return (
    <div className="shell">
      <header className="topbar">
        <Link href="/" className="logo"><span>C</span>Latihan CPNS</Link>
        <nav><Link href="/"><button>Latihan</button></Link><Link href="/materi"><button>Materi</button></Link><Link href="/peringkat"><button>Peringkat</button></Link><button className="on">Peluang Formasi</button></nav>
        <Akun />
      </header>
      <section className="hero">
        <h1>Cek posisi skor Anda terhadap instansi</h1>
        <p>Bandingkan skor SKD Anda dengan nilai tengah skor terendah yang lolos ke SKB pada CPNS 2024 di {NASIONAL.instansi} instansi.</p>
      </section>

      <div className="card catatan" role="note">
        <b>Catatan penting tentang data ini</b>
        <ul>
          <li><b>Bukan data resmi.</b> Angka diolah pihak ketiga ({SUMBER.nama}) dari hasil SKD CPNS 2024, bukan dari BKN atau instansi. Diambil pada {SUMBER.diakses} dari <a href={SUMBER.url} target="_blank" rel="noreferrer">{SUMBER.url.replace('https://', '')}</a>.</li>
          <li><b>Yang diukur:</b> skor SKD terendah peserta yang lolos ke SKB pada tiap formasi, lalu diambil nilai tengah (median) per instansi. Bukan skor akhir kelulusan.</li>
          <li><b>Rentang antarformasi lebar.</b> Formasi favorit bisa jauh di atas nilai tengah. Skor di atas nilai tengah tidak menjamin lolos pada formasi yang Anda incar.</li>
          <li><b>Bukan ramalan.</b> Persaingan 2026 bisa berbeda. Pastikan formasi, syarat, dan jadwal di <a href="https://sscasn.bkn.go.id" target="_blank" rel="noreferrer">sscasn.bkn.go.id</a> dan pengumuman resmi instansi.</li>
        </ul>
      </div>

      <div className="cols" style={{ marginTop: 20 }}>
        <div>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <input className="inp" style={{ maxWidth: 340, margin: 0 }} placeholder="Cari instansi…" value={cari} onChange={(e) => setCari(e.target.value)} aria-label="Cari instansi" />
            <div className="row" style={{ margin: 0 }}>
              {[['m', 'Nilai tengah'], ['f', 'Formasi terbanyak'], ['n', 'Nama']].map(([k, l]) => <button key={k} className={`chip ${urut === k ? 'on' : ''}`} onClick={() => setUrut(k)}>{l}</button>)}
            </div>
          </div>
          {daftar.length === 0 && <div className="card">Tidak ada instansi yang cocok.</div>}
          {daftar.map((x) => {
            const [lbl, kls] = status(x.m), sel = total - x.m;
            return (
              <div className="card" key={x.n}>
                <div className="top"><b>{x.n}</b>{ada && <span className={`pill ${kls}`}>{lbl}</span>}</div>
                <p className="sub" style={{ margin: '2px 0 12px', fontSize: '.9rem' }}>
                  Nilai tengah <b>{x.m}</b>{x.r && <> · rentang {x.r[0]}–{x.r[1]}</>} · {x.f.toLocaleString('id-ID')} formasi 2024{ada && <> · selisih <b>{sel >= 0 ? '+' : ''}{sel}</b></>}
                </p>
                <div className="skala" aria-hidden="true">
                  {x.r && <i className="rng" style={{ left: pos(x.r[0]) + '%', width: pos(x.r[1]) - pos(x.r[0]) + '%' }} />}
                  <i className="med" style={{ left: pos(x.m) + '%' }} />
                  {ada && <i className="me" style={{ left: pos(total) + '%' }} />}
                </div>
              </div>
            );
          })}
          <p className="sub" style={{ fontSize: '.85rem' }}>Skala 280–480. Garis hitam: nilai tengah. Blok biru muda: rentang antarformasi (hanya untuk instansi yang datanya ada). Titik kuning: skor Anda. Nilai tengah nasional: {NASIONAL.m} dari {NASIONAL.formasi.toLocaleString('id-ID')} formasi.</p>
        </div>
        <aside>
          <div className="card" style={{ position: 'sticky', top: 12 }}>
            <h2>Skor SKD Anda</h2>
            {['twk', 'tiu', 'tkp'].map((k) => (
              <div key={k} style={{ marginBottom: 10 }}>
                <label htmlFor={k}><b>{LABEL[k]}</b> <span className="sub" style={{ fontSize: '.85rem' }}>(maks {MAKS[k]}, ambang {AMBANG[k]})</span></label>
                <input id={k} type="number" inputMode="numeric" min="0" max={MAKS[k]} className="inp" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
              </div>
            ))}
            <button style={{ width: '100%' }} onClick={pakaiSimulasi}>Pakai skor simulasi terakhir</button>
            {info && <p className="sub" style={{ margin: '8px 0 0', fontSize: '.85rem' }}>{info}</p>}
            {ada && (
              <div style={{ marginTop: 14 }}>
                <div className="big" style={{ fontSize: '2.2rem' }}>{total}<small style={{ fontSize: '.9rem', color: 'var(--mu)' }}> / 550</small></div>
                <p style={{ margin: '4px 0' }}>Di atas nilai tengah pada <b>{diAtas}</b> dari {INSTANSI.length} instansi.</p>
                {kurang.length > 0 && <div className="err" role="alert">{kurang.map((k) => LABEL[k]).join(', ')} masih di bawah ambang. Untuk pelamar umum, itu berarti tidak lolos SKD berapa pun totalnya. Ambang khusus (cumlaude, disabilitas, Papua) berbeda.</div>}
              </div>
            )}
          </div>
        </aside>
      </div>
      <footer>Data: {SUMBER.nama}, tidak resmi, diambil {SUMBER.diakses}. Selalu rujuk pengumuman resmi BKN dan instansi.</footer>
    </div>
  );
}
