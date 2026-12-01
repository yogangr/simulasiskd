import { sql } from '@/lib/db';
import { galat } from '@/lib/auth';
export const dynamic = 'force-dynamic';
// Mode latihan: membuka kunci dan pembahasan satu soal.
export async function POST(req) {
  const b = await req.json().catch(() => ({})), id = Number.parseInt(b.id);
  if (!Number.isInteger(id)) return galat('Data tidak valid.');
  try {
    const r = await sql`SELECT kunci, skor, pembahasan FROM soal WHERE id = ${id}`;
    return r.length ? Response.json(r[0]) : galat('Soal tidak ditemukan.', 404);
  } catch { return galat('Terjadi kesalahan server.', 500); }
}
