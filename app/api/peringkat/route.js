import { sql, siap } from '@/lib/db';
import { getUser } from '@/lib/auth';
export const dynamic = 'force-dynamic';
// Satu baris per akun (skor terbaik), hanya dari simulasi SKD.
export async function GET() {
  const u = await getUser();
  try {
    await siap();
    const rows = await sql`SELECT * FROM (
        SELECT DISTINCT ON (h.pengguna_id) h.pengguna_id, p.nama, h.skor, h.maks, h.detik, h.skor_twk, h.skor_tiu, h.skor_tkp
        FROM hasil h JOIN pengguna p ON p.id = h.pengguna_id WHERE h.kategori = 'Simulasi'
        ORDER BY h.pengguna_id, h.skor DESC, h.detik ASC) t
      ORDER BY skor DESC, detik ASC LIMIT 50`;
    return Response.json(rows.map(({ pengguna_id, ...r }) => ({ ...r, saya: pengguna_id === u?.id })));
  } catch { return Response.json([]); }
}
