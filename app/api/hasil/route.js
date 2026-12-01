import { sql, siap } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET() {
  try { await siap(); return Response.json(await sql`SELECT kategori, skor, maks, detik, dibuat FROM hasil ORDER BY dibuat DESC LIMIT 5`); }
  catch { return Response.json([]); }
}
export async function POST(req) {
  const b = await req.json();
  const kategori = String(b.kategori || '').slice(0, 20);
  const nama = b.nama ? String(b.nama).trim().slice(0, 30) : null;
  if (kategori === 'Simulasi' && (!nama || nama.length < 3)) return Response.json({ ok: false, error: 'Nama wajib diisi' }, { status: 400 });
  const n = (x, m) => Math.min(Math.max(x | 0, 0), m);
  const maks = n(b.maks, 550), twk = n(b.twk, 150), tiu = n(b.tiu, 175), tkp = n(b.tkp, 225);
  const skor = n(b.skor, maks), detik = n(b.detik, 6000);
  try {
    await siap();
    await sql`INSERT INTO hasil (kategori, nama, skor, maks, detik, skor_twk, skor_tiu, skor_tkp) VALUES (${kategori}, ${nama}, ${skor}, ${maks}, ${detik}, ${twk}, ${tiu}, ${tkp})`;
    return Response.json({ ok: true });
  } catch { return Response.json({ ok: false }, { status: 500 }); }
}
