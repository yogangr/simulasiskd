import { sql, siap } from '@/lib/db';
import { getUser, galat } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function GET() {
  const u = await getUser();
  if (!u) return Response.json([]);
  try { await siap(); return Response.json(await sql`SELECT kategori, skor, maks, detik, dibuat FROM hasil WHERE pengguna_id = ${u.id} ORDER BY dibuat DESC LIMIT 5`); }
  catch { return Response.json([]); }
}
export async function POST(req) {
  const u = await getUser();
  const b = await req.json().catch(() => ({}));
  const kategori = String(b.kategori || '').slice(0, 20);
  if (kategori === 'Simulasi') return galat('Skor simulasi dicatat otomatis oleh server.', 403);
  const n = (x, m) => Math.min(Math.max(x | 0, 0), m);
  const maks = n(b.maks, 550), twk = n(b.twk, 150), tiu = n(b.tiu, 175), tkp = n(b.tkp, 225);
  const skor = n(b.skor, maks), detik = n(b.detik, 6000);
  try {
    await siap();
    await sql`INSERT INTO hasil (kategori, pengguna_id, nama, skor, maks, detik, skor_twk, skor_tiu, skor_tkp)
      VALUES (${kategori}, ${u?.id ?? null}, ${u?.nama ?? null}, ${skor}, ${maks}, ${detik}, ${twk}, ${tiu}, ${tkp})`;
    return Response.json({ ok: true });
  } catch { return galat('Gagal menyimpan.', 500); }
}
