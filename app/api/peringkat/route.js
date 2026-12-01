import { sql, siap } from '@/lib/db';
export const dynamic = 'force-dynamic';
// Satu baris per nama (skor terbaik), hanya dari simulasi SKD.
export async function GET() {
  try {
    await siap();
    const rows = await sql`SELECT * FROM (
        SELECT DISTINCT ON (lower(nama)) nama, skor, maks, detik, skor_twk, skor_tiu, skor_tkp, dibuat
        FROM hasil WHERE kategori = 'Simulasi' AND nama IS NOT NULL
        ORDER BY lower(nama), skor DESC, detik ASC) t
      ORDER BY skor DESC, detik ASC LIMIT 50`;
    return Response.json(rows);
  } catch { return Response.json([]); }
}
