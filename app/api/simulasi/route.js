import { sql } from '@/lib/db';
export const dynamic = 'force-dynamic';
const KUOTA = { TWK: 30, TIU: 35, TKP: 45 };
export async function GET() {
  try {
    const parts = await Promise.all(Object.entries(KUOTA).map(([k, n]) =>
      sql`SELECT id, kategori, pertanyaan, opsi, kunci, skor, pembahasan FROM soal WHERE kategori = ${k} ORDER BY random() LIMIT ${n}`));
    return Response.json(parts.flat());
  } catch {
    return Response.json({ error: 'Database belum siap. Cek DATABASE_URL lalu jalankan npm run seed.' }, { status: 500 });
  }
}
