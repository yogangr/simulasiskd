import { sql } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET(req) {
  const p = new URL(req.url).searchParams;
  const k = ['TWK', 'TIU', 'TKP'].includes(p.get('kategori')) ? p.get('kategori') : 'Semua';
  const n = Math.min(Math.max(parseInt(p.get('n')) || 10, 1), 50);
  try {
    const rows = await sql`SELECT id, kategori, pertanyaan, opsi, kunci, skor, pembahasan FROM soal
      WHERE (${k} = 'Semua' OR kategori = ${k}) ORDER BY random() LIMIT ${n}`;
    return Response.json(rows);
  } catch (e) {
    return Response.json({ error: 'Database belum siap. Cek DATABASE_URL lalu jalankan npm run seed.' }, { status: 500 });
  }
}
