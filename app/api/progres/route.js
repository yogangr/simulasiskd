import { sql, siap } from '@/lib/db';
import { getUser, galat } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function GET() {
  const u = await getUser();
  if (!u) return Response.json({ login: false });
  try { await siap(); const r = await sql`SELECT bab_id FROM progres_materi WHERE pengguna_id = ${u.id}`; return Response.json({ login: true, selesai: r.map((x) => x.bab_id) }); }
  catch { return Response.json({ login: true, selesai: [] }); }
}
export async function POST(req) {
  const u = await getUser();
  if (!u) return galat('Belum masuk.', 401);
  const b = await req.json().catch(() => ({})), id = String(b.id || '').slice(0, 40);
  if (!id) return galat('Data tidak valid.');
  try {
    await siap();
    if (b.selesai) await sql`INSERT INTO progres_materi (pengguna_id, bab_id) VALUES (${u.id}, ${id}) ON CONFLICT DO NOTHING`;
    else await sql`DELETE FROM progres_materi WHERE pengguna_id = ${u.id} AND bab_id = ${id}`;
    return Response.json({ ok: true });
  } catch { return galat('Gagal menyimpan.', 500); }
}
