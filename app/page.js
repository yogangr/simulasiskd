'use client';
import { useEffect, useState } from 'react';
import Akun from '@/components/Akun';

const KAT = [
  { k: 'Semua', t: 'Campuran', d: 'TWK, TIU, dan TKP diacak', c: '#7c3aed' },
  { k: 'TWK', t: 'Wawasan Kebangsaan', d: 'Pancasila, UUD 1945, sejarah, bela negara', c: '#f97316' },
  { k: 'TIU', t: 'Intelegensia Umum', d: 'Numerik, deret, verbal, logika', c: '#2563eb' },
  { k: 'TKP', t: 'Karakteristik Pribadi', d: 'Situasi kerja, setiap pilihan bernilai 1–5', c: '#059669' },
];
const warna = (k) => KAT.find((x) => x.k === k)?.c;
const nilai = (q, p) => (p == null ? 0 : q.skor ? q.skor[p] : p === q.kunci ? 5 : 0);
const AMBANG = { TWK: 65, TIU: 80, TKP: 166 };
const NAV = ['Latihan', 'Materi', 'Simulasi SKD', 'Peringkat', 'Peluang Formasi', 'Statistik'];
const FITUR = [
  ['📈', 'Statistik belajar', 'Grafik perkembangan skor per kategori dari waktu ke waktu.'],
  ['🔖', 'Soal tersimpan', 'Tandai soal sulit dan ulangi kapan saja.'],
  ['🎯', 'Target nilai', 'Pantau jarak skor Anda terhadap nilai ambang SKD.'],
];
const fmt = (s) => `${String(Math.floor(Math.max(s, 0) / 60)).padStart(2, '0')}:${String(Math.max(s, 0) % 60).padStart(2, '0')}`;

const TK = ['', 'Mudah', 'Sedang', 'Sulit'];
const isSvg = (o) => typeof o === 'string' && o.startsWith('<svg');
const Gbr = ({ s, w }) => <img alt="" width={w} src={'data:image/svg+xml;utf8,' + encodeURIComponent(s)} />;
const Op = ({ o }) => (isSvg(o) ? <Gbr s={o} w={72} /> : o);
const Top = ({ right }) => (
  <header className="topbar"><div className="logo"><span>C</span>Latihan CPNS</div>{right}</header>
);
export default function Home() {
  const [view, setView] = useState('menu');
  const [kat, setKat] = useState('Semua');
  const [n, setN] = useState(10);
  const [qs, setQs] = useState([]);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState({});
  const [left, setLeft] = useState(0);
  const [total, setTotal] = useState(0);
  const [riwayat, setRiwayat] = useState([]);
  const [stat, setStat] = useState({});
  const [mode, setMode] = useState('latihan');
  const [user, setUser] = useState(undefined);
  const [token, setToken] = useState('');
  const [tk, setTk] = useState(0);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const muatRiwayat = () => fetch('/api/hasil').then((r) => r.json()).then(setRiwayat).catch(() => {});
  useEffect(() => { fetch('/api/auth/saya').then((r) => r.json()).then((d) => setUser(d.user)).catch(() => setUser(null)); muatRiwayat(); fetch('/api/statistik').then((r) => r.json()).then(setStat).catch(() => {}); }, []);
  useEffect(() => {
    if (view !== 'quiz') return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [view]);
  useEffect(() => { if (view === 'quiz' && left <= 0) selesai(); }, [left, view]);

  async function mulai(m = 'latihan') {
    setLoading(true); setErr('');
    try {
      const r = await fetch(m === 'sim' ? '/api/simulasi' : `/api/soal?kategori=${kat}&n=${n}&tingkat=${tk}`);
      const j = await r.json(), d = m === 'sim' ? j.soal : j;
      if (!r.ok || !Array.isArray(d) || !d.length) throw new Error(j.error || 'Belum ada soal untuk pilihan ini. Coba tingkat lain atau jalankan npm run seed.');
      setToken(m === 'sim' ? j.token : ''); const w = m === 'sim' ? 6000 : d.length * 60; setMode(m); setQs(d); setI(0); setAns({}); setTotal(w); setLeft(w); setView('quiz');
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }
  async function selesai() {
    if (view !== 'quiz') return;
    setView('menilai');
    const H = { 'Content-Type': 'application/json' };
    try {
      if (mode === 'sim') {
        const jawaban = Object.fromEntries(Object.entries(ans).map(([k, p]) => [qs[k].id, p]));
        const r = await fetch('/api/simulasi/selesai', { method: 'POST', headers: H, body: JSON.stringify({ token, jawaban }) });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Gagal menghitung hasil.');
        setQs(qs.map((q) => ({ ...q, ...d.info[q.id] }))); setLeft(total - d.detik);
      } else {
        const lengkap = await Promise.all(qs.map(async (q) => ('pembahasan' in q ? q
          : { ...q, ...(await fetch('/api/jawab', { method: 'POST', headers: H, body: JSON.stringify({ id: q.id }) }).then((r) => r.json())) })));
        setQs(lengkap);
        const sk = (k) => lengkap.reduce((a, q, k2) => a + (q.kategori === k ? nilai(q, ans[k2]) : 0), 0);
        const skor = lengkap.reduce((a, q, k2) => a + nilai(q, ans[k2]), 0);
        fetch('/api/hasil', { method: 'POST', headers: H,
          body: JSON.stringify({ kategori: kat, twk: sk('TWK'), tiu: sk('TIU'), tkp: sk('TKP'), skor, maks: qs.length * 5, detik: total - Math.max(left, 0) }) })
          .then(muatRiwayat).catch(() => {});
      }
      setView('hasil');
    } catch (e) { setErr(e.message || 'Gagal.'); setView('menu'); }
  }
  async function pilih(idx, p) {
    if (mode !== 'sim') {
      try {
        const d = await fetch('/api/jawab', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: qs[idx].id }) }).then((r) => r.json());
        setQs((a) => a.map((x, k) => (k === idx ? { ...x, ...d } : x)));
      } catch { return; }
    }
    setAns((a) => (a[idx] != null && mode !== 'sim' ? a : { ...a, [idx]: p }));
  }

  if (view === 'menilai') {
    return (
      <div className="shell"><Top right={null} />
        <div className="card namacard"><h2>Menghitung hasil…</h2><p className="sub" style={{ margin: 0 }}>Mohon tunggu sebentar.</p></div>
      </div>
    );
  }

  if (view === 'quiz') {
    const q = qs[i], pick = ans[i], sudah = pick != null, c = warna(q.kategori), terjawab = Object.keys(ans).length, sim = mode === 'sim', reveal = sudah && !sim;
    return (
      <div className="shell">
        <Top right={<span className="timer" aria-label="Sisa waktu">⏱ {fmt(left)}</span>} />
        <div className="bar thick"><i style={{ width: `${(terjawab / qs.length) * 100}%`, background: c }} /></div>
        <p className="sub" style={{ margin: '6px 0 16px' }}>{terjawab} dari {qs.length} soal dijawab</p>
        <div className="qcols">
          <div>
            <div className="card qcard" style={{ borderTopColor: c }}>
              <div className="row"><span className="pill" style={{ background: c }}>{q.kategori}</span>{q.tingkat && <span className="pill" style={{ background: '#64748b' }}>{TK[q.tingkat]}</span>}<span className="sub" style={{ margin: 0 }}>Soal {i + 1} dari {qs.length}</span></div>
              <h2 className="qt">{q.pertanyaan}</h2>
              {q.gambar && <div className="gbr"><Gbr s={q.gambar} /></div>}
              {q.opsi.map((o, j) => {
                let cls = 'opt';
                if (sim && j === pick) cls += ' sel'; if (reveal) { if (q.skor ? q.skor[j] === 5 : j === q.kunci) cls += ' ok'; else if (j === pick) cls += ' no'; }
                return (
                  <button key={j} className={cls} disabled={reveal} onClick={() => pilih(i, j)}>
                    <span className="ltr">{String.fromCharCode(65 + j)}</span><span className="otx">{isSvg(o) ? <Gbr s={o} w={84} /> : o}</span>
                    {reveal && q.skor && <span className="pt">+{q.skor[j]}</span>}
                  </button>
                );
              })}
              {reveal && (
                <div className="exp"><b>{q.skor ? `Nilai Anda: ${q.skor[pick]} dari 5` : pick === q.kunci ? '✓ Benar, +5' : '✗ Kurang tepat, 0'}</b><br />{q.pembahasan}</div>
              )}
            </div>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <button disabled={i === 0} onClick={() => setI(i - 1)}>← Sebelumnya</button>
              {i < qs.length - 1
                ? <button className="pri" onClick={() => setI(i + 1)}>Berikutnya →</button>
                : <button className="pri" onClick={selesai}>Selesai dan lihat hasil</button>}
            </div>
          </div>
          <aside className="card">
            <h2>Nomor soal</h2>
            <div className="nav" role="navigation" aria-label="Nomor soal">
              {qs.map((x, j) => (
                <button key={j} className={`${j === i ? 'cur' : ''} ${ans[j] != null ? (sim ? 'done' : nilai(x, ans[j]) === 5 ? 'ok' : 'no') : ''}`} onClick={() => setI(j)}>{j + 1}</button>
              ))}
            </div>
            {!sim && <p className="legend"><i className="d ok" />Tepat <i className="d no" />Kurang tepat <i className="d" />Belum</p>}
            {sim && <p className="legend">Jawaban dan pembahasan dibuka setelah simulasi selesai. Anda bisa mengubah jawaban kapan saja.</p>}
            <button className="pri" style={{ width: '100%' }} onClick={selesai}>{sim ? 'Akhiri simulasi' : 'Akhiri latihan'}</button>
          </aside>
        </div>
      </div>
    );
  }

  if (view === 'hasil') {
    const skor = qs.reduce((a, q, j) => a + nilai(q, ans[j]), 0), maks = qs.length * 5, pct = Math.round((skor / maks) * 100);
    const dijawab = Object.keys(ans).length;
    const benar = qs.filter((q, j) => ans[j] != null && nilai(q, ans[j]) === 5).length;
    const ulang = qs.map((q, j) => [q, j]).filter(([q, j]) => nilai(q, ans[j]) < 5);
    const per = KAT.slice(1).map((c) => {
      const l = qs.map((q, j) => [q, j]).filter(([q]) => q.kategori === c.k);
      return { ...c, s: l.reduce((a, [q, j]) => a + nilai(q, ans[j]), 0), m: l.length * 5 };
    }).filter((x) => x.m);
    const sim = mode === 'sim', lolos = per.length === 3 && per.every((x) => x.s >= AMBANG[x.k]);
    const pesan = sim ? (lolos ? 'Skor Anda memenuhi nilai ambang di ketiga kategori. Pertahankan.' : 'Ada kategori yang belum mencapai nilai ambang. Fokus pada kategori tersebut lalu ulangi simulasi.') : pct >= 80 ? 'Sangat baik! Pertahankan ritme latihan Anda.' : pct >= 60 ? 'Cukup baik. Pelajari pembahasan di bawah, lalu coba lagi.' : 'Masih perlu latihan. Mulai dari pembahasan soal di bawah.';
    return (
      <div className="shell">
        <Top right={<button onClick={() => setView('menu')}>Ke beranda</button>} />
        <section className="hero res">
          <div className="ring" style={{ '--p': pct }}><div><b>{pct}%</b><span>{skor} / {maks}</span></div></div>
          <div><h1>{sim ? 'Simulasi selesai' : 'Latihan selesai'}</h1><p>{pesan}</p>
            <div className="row"><button className="pri" onClick={() => setView('menu')}>Latihan lagi</button>{sim && <a href="/peringkat"><button>Lihat peringkat</button></a>}</div></div>
        </section>
        <div className="tiles">
          <div><b style={{ color: 'var(--ok)' }}>{benar}</b>jawaban tepat</div>
          <div><b style={{ color: 'var(--no)' }}>{dijawab - benar}</b>kurang tepat</div>
          <div><b>{qs.length - dijawab}</b>tidak dijawab</div>
          <div><b>{fmt(total - left)}</b>waktu dipakai</div>
        </div>
        {sim && (<>
          <h2 className="sec">Perbandingan dengan nilai ambang</h2>
          <div className="grid">
            {per.map((x) => { const ok = x.s >= AMBANG[x.k]; return (
              <div className="card" key={x.k}><b>{x.k}</b>
                <div className="big" style={{ fontSize: '2rem', color: ok ? 'var(--ok)' : 'var(--no)' }}>{x.s}<small style={{ fontSize: '.9rem', color: 'var(--mu)' }}> / ambang {AMBANG[x.k]}</small></div>
                <span className="pill" style={{ background: ok ? 'var(--ok)' : 'var(--no)' }}>{ok ? 'Memenuhi' : 'Belum memenuhi'}</span></div>); })}
          </div>
        </>)}
        <h2 className="sec">Skor per kategori</h2>
        <div className="grid">
          {per.map((x) => (
            <div className="card" key={x.k}>
              <div className="top"><b>{x.k} · {x.t}</b><b style={{ color: x.c }}>{x.s}/{x.m}</b></div>
              <div className="bar thick"><i style={{ width: `${(x.s / x.m) * 100}%`, background: x.c }} /></div>
            </div>
          ))}
        </div>
        <h2 className="sec">Pembahasan untuk diulang</h2>
        {ulang.length === 0 && <div className="card">Semua jawaban sudah tepat. Hebat!</div>}
        {ulang.map(([q, j]) => {
          const best = q.skor ? q.skor.indexOf(5) : q.kunci;
          return (
            <div className="card qcard" key={j} style={{ borderTopColor: warna(q.kategori) }}>
              <span className="pill" style={{ background: warna(q.kategori) }}>{q.kategori}</span>
              <h2 className="qt" style={{ fontSize: '1.05rem' }}>{q.pertanyaan}</h2>
              {q.gambar && <div className="gbr"><Gbr s={q.gambar} /></div>}
              <p style={{ margin: '4px 0' }}><b>Jawaban Anda:</b> {ans[j] == null ? 'Tidak dijawab' : <Op o={q.opsi[ans[j]]} />}</p>
              <p style={{ margin: '4px 0', color: 'var(--ok)' }}><b>Jawaban terbaik:</b> <Op o={q.opsi[best]} /></p>
              <div className="exp">{q.pembahasan}</div>
            </div>
          );
        })}
      </div>
    );
  }

  const jml = (k) => (k === 'Semua' ? Object.values(stat).reduce((a, b) => a + b, 0) : stat[k] || 0);
  return (
    <div className="shell">
      <header className="topbar">
        <div className="logo"><span>C</span>Latihan CPNS</div>
        <nav aria-label="Menu utama">
          {NAV.map((m, j) => <button key={m} className={j === 0 ? 'on' : ''} disabled={j > 4} onClick={() => j === 4 ? (window.location.href = '/peluang') : j === 3 ? (window.location.href = '/peringkat') : j === 1 ? (window.location.href = '/materi') : j === 2 && document.getElementById('sim')?.scrollIntoView({ behavior: 'smooth' })} title={j > 4 ? 'Segera hadir' : ''}>{m}</button>)}
        </nav>
        <Akun />
      </header>
      <section className="hero">
        <h1>Siap lolos SKD CPNS? Mulai latihan hari ini.</h1>
        <p>Latihan TWK, TIU, dan TKP dengan timer, pembahasan langsung, dan catatan skor di setiap sesi.</p>
        <button className="pri" onClick={() => document.getElementById('mulai')?.scrollIntoView({ behavior: 'smooth' })}>Pilih latihan</button>
        <div className="stats">
          <div><b>{jml('Semua')}</b>soal latihan</div>
          {KAT.slice(1).map((c) => <div key={c.k}><b>{jml(c.k)}</b>soal {c.k}</div>)}
        </div>
      </section>
      <div className="cols">
        <div id="mulai">
          {err && <div className="err" role="alert">{err}</div>}
          <div className="card simcard" id="sim">
            <div><h2>Simulasi SKD lengkap</h2><p className="sub" style={{ margin: 0 }}>30 soal TWK, 35 TIU, 45 TKP dalam 100 menit. Pembahasan dibuka setelah selesai. Perlu akun agar skor tercatat di peringkat.</p></div>
            <button className="pri" onClick={() => { setErr(''); if (user) mulai('sim'); else window.location.href = '/masuk?lanjut=/'; }} disabled={loading}>{loading ? 'Memuat…' : user ? 'Mulai simulasi' : 'Masuk untuk simulasi'}</button>
          </div>
          <h2 className="sec" style={{ marginTop: 0 }}>Latihan per kategori</h2>
          <div className="grid">
            {KAT.map((c) => (
              <button key={c.k} className={`kat ${kat === c.k ? 'on' : ''}`} style={{ borderLeftColor: c.c }} onClick={() => setKat(c.k)}>
                <b>{c.k === 'Semua' ? c.t : `${c.k} · ${c.t}`}</b><span>{c.d}</span><span><b style={{ color: c.c }}>{jml(c.k)} soal</b></span>
              </button>
            ))}
          </div>
          <div className="card">
            <b>Jumlah soal</b>
            <div className="row">
              {[10, 20, 30].map((v) => <button key={v} className={`chip ${n === v ? 'on' : ''}`} onClick={() => setN(v)}>{v} soal · {v} menit</button>)}
            </div>
            <b>Tingkat kesulitan</b>
            <div className="row">
              {[[0, 'Semua'], [1, 'Mudah'], [2, 'Sedang'], [3, 'Sulit']].map(([v, l]) => <button key={v} className={`chip ${tk === v ? 'on' : ''}`} onClick={() => setTk(v)}>{l}</button>)}
            </div>
            <button className="pri" onClick={() => mulai()} disabled={loading}>{loading ? 'Memuat soal…' : 'Mulai latihan'}</button>
          </div>
        </div>
        <aside>
          <a className="card matcard" href="/peluang"><b>🎯 Cek peluang formasi</b><span>Bandingkan skor Anda dengan skor lolos per instansi</span></a>
          <a className="card matcard" href="/peringkat"><b>🏆 Peringkat simulasi</b><span>Lihat skor tertinggi peserta simulasi SKD</span></a>
          <a className="card matcard" href="/materi"><b>📚 Materi belajar</b><span>28 bab materi plus tips dan trik menjawab</span></a>
          <div className="card pg"><h2>Nilai ambang SKD</h2>
            <div><span>TWK</span><b>65</b></div><div><span>TIU</span><b>80</b></div><div><span>TKP</span><b>166</b></div>
            <p className="sub" style={{ margin: '10px 0 0', fontSize: '.85rem' }}>Acuan nilai ambang CPNS 2024. Cek pengumuman resmi setiap seleksi.</p>
          </div>
          <div className="card"><h2>Latihan terakhir</h2>
            {riwayat.length === 0 && <p className="sub" style={{ margin: 0 }}>Belum ada riwayat. Selesaikan satu latihan untuk melihat skor di sini.</p>}
            {riwayat.map((r, j) => (
              <div className="top" key={j}><span>{r.kategori} · {new Date(r.dibuat).toLocaleDateString('id-ID')}</span><b>{r.skor}/{r.maks}</b></div>
            ))}
          </div>
        </aside>
      </div>
      <h2 className="sec">Fitur yang akan hadir</h2>
      <div className="soon">
        {FITUR.map(([ic, t, d]) => (
          <div className="fit" key={t} aria-disabled="true"><span className="badge">Segera hadir</span><i>{ic}</i><b>{t}</b><span>{d}</span></div>
        ))}
      </div>
      <footer>Soal latihan buatan sendiri dan bukan soal resmi BKN.</footer>
    </div>
  );
}
