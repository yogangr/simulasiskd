'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Akun from '@/components/Akun';
import { KAT, MATERI, TIPS } from '@/data/materi';

export default function Materi() {
  const [k, setK] = useState('TWK');
  const [id, setId] = useState(MATERI[0].id);
  const [done, setDone] = useState([]);
  const [lihat, setLihat] = useState({});
  const [login, setLogin] = useState(false);
  useEffect(() => {
    fetch('/api/progres').then((r) => r.json()).then((d) => {
      if (d.login) { setLogin(true); setDone(d.selesai); }
      else { try { setDone(JSON.parse(localStorage.getItem('materi-selesai') || '[]')); } catch {} }
    }).catch(() => {});
  }, []);
  const simpan = (d, bab, selesai) => {
    setDone(d);
    if (login) fetch('/api/progres', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: bab, selesai }) }).catch(() => {});
    else { try { localStorage.setItem('materi-selesai', JSON.stringify(d)); } catch {} }
  };
  const list = MATERI.filter((m) => m.k === k);
  const idx = MATERI.findIndex((m) => m.id === id), m = MATERI[idx], c = KAT[m.k].c, sudah = done.includes(id);
  const pilih = (x) => { setId(x.id); setK(x.k); setLihat({}); window.scrollTo({ top: 0 }); };
  const pct = Math.round((done.length / MATERI.length) * 100);
  const tipsView = (
    <div>
      {TIPS.map((g) => (
        <section key={g.k}>
          <h2 className="sec" style={{ color: g.c }}>{g.t}</h2>
          <div className="grid">
            {g.items.map(([t, d]) => <div className="card tip" key={t} style={{ borderLeftColor: g.c }}><b>{t}</b><p>{d}</p></div>)}
          </div>
        </section>
      ))}
    </div>
  );
  return (
    <div className="shell">
      <header className="topbar">
        <Link href="/" className="logo"><span>C</span>Latihan CPNS</Link>
        <nav><Link href="/"><button>Latihan</button></Link><button className="on">Materi</button><Link href="/peluang"><button>Peluang Formasi</button></Link></nav><Akun />
      </header>
      <section className="hero">
        <h1>Materi belajar SKD</h1>
        <p>Ringkasan TWK, TIU, dan TKP per bab, contoh soal, serta tips dan trik menjawab.</p>
        <div className="stats"><div><b>{done.length}/{MATERI.length}</b>bab selesai</div><div><b>{pct}%</b>progres belajar</div></div>
      </section>
      {!login && <p className="sub">Masuk ke akun agar progres belajar tersimpan dan ikut berpindah perangkat.</p>}
      <div className="row">
        {Object.entries(KAT).map(([key, v]) => (
          <button key={key} className={`chip ${k === key ? 'on' : ''}`} onClick={() => { setK(key); pilih(MATERI.find((x) => x.k === key)); }}>{key} · {v.n}</button>
        ))}
        <button className={`chip ${k === 'TIPS' ? 'on' : ''}`} onClick={() => setK('TIPS')}>💡 Tips dan Trik</button>
      </div>
      {k === 'TIPS' ? tipsView : (
      <div className="mcols">
        <aside className="card">
          {list.map((x) => (
            <button key={x.id} className={`bab ${x.id === id ? 'on' : ''}`} onClick={() => pilih(x)}>
              <span>{done.includes(x.id) ? '✓' : '○'}</span>{x.t}
            </button>
          ))}
        </aside>
        <article>
          <div className="card qcard" style={{ borderTopColor: c }}>
            <span className="pill" style={{ background: c }}>{m.k}</span>
            <h2 className="qt">{m.t}</h2>
            <p className="sub">{m.ring}</p>
            <ul className="poin">{m.poin.map((p, i) => <li key={i}>{p}</li>)}</ul>
          </div>
          {[{ q: m.q, j: m.j }, ...(m.lagi || [])].map((c, n) => (
            <div className="card" key={m.id + n}>
              <b>Contoh soal {n + 1}</b>
              <p>{c.q}</p>
              {lihat[n] ? <div className="exp">{c.j}</div> : <button onClick={() => setLihat({ ...lihat, [n]: true })}>Lihat pembahasan</button>}
            </div>
          ))}
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <button disabled={idx === 0} onClick={() => pilih(MATERI[idx - 1])}>← Sebelumnya</button>
            <button className={sudah ? '' : 'pri'} onClick={() => simpan(sudah ? done.filter((x) => x !== id) : [...done, id], id, !sudah)}>{sudah ? '✓ Sudah dipelajari' : 'Tandai selesai'}</button>
            <button disabled={idx === MATERI.length - 1} onClick={() => pilih(MATERI[idx + 1])}>Berikutnya →</button>
          </div>
          <div className="card simcard"><div><h2>Sudah paham bab ini?</h2><p className="sub" style={{ margin: 0 }}>Uji dengan latihan soal {m.k}.</p></div><Link href="/"><button className="pri">Ke latihan soal</button></Link></div>
        </article>
      </div>)}
    </div>
  );
}
