import { sql, siap } from '@/lib/db';
import { getUser, galat } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function GET() {
  const u = await getUser();
  if (!u) return galat('Masuk dulu untuk memakai skor simulasi Anda.', 401);
  try {
    await siap();
    const r = await sql`SELECT skor_twk AS twk, skor_tiu AS tiu, skor_tkp AS tkp FROM hasil
      WHERE pengguna_id = ${u.id} AND kategori = 'Simulasi' ORDER BY dibuat DESC LIMIT 1`;
    return r.length ? Response.json(r[0]) : galat('Belum ada simulasi yang tercatat.', 404);
  } catch { return galat('Terjadi kesalahan server.', 500); }
}
