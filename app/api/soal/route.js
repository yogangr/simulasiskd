import { sql, siap } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET(req) {
  const p = new URL(req.url).searchParams;
  const k = ['TWK', 'TIU', 'TKP'].includes(p.get('kategori')) ? p.get('kategori') : 'Semua';
  const tk = [1, 2, 3].includes(Number(p.get('tingkat'))) ? Number(p.get('tingkat')) : 0;
  const n = Math.min(Math.max(parseInt(p.get('n')) || 10, 1), 50);
  try {
    await siap();
    const rows = await sql`SELECT id, kategori, pertanyaan, opsi, gambar, tingkat FROM soal
      WHERE (${k} = 'Semua' OR kategori = ${k}) AND (${tk}::int = 0 OR tingkat = ${tk}) ORDER BY random() LIMIT ${n}`;
    return Response.json(rows);
  } catch (e) {
    return Response.json({ error: 'Database belum siap. Cek DATABASE_URL lalu jalankan npm run seed.' }, { status: 500 });
  }
}
