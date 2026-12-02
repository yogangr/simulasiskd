import { sql, siap } from '@/lib/db';
import { getUser, buatToken, galat, pesanGalat } from '@/lib/auth';
export const dynamic = 'force-dynamic';
const KUOTA = { TWK: 30, TIU: 35, TKP: 45 };
export async function GET() {
  const u = await getUser();
  if (!u) return galat('Masuk dulu untuk mengikuti simulasi.', 401);
  try {
    await siap();
    const parts = await Promise.all(Object.entries(KUOTA).map(([k, n]) =>
      sql`SELECT id, kategori, pertanyaan, opsi, gambar, tingkat FROM soal WHERE kategori = ${k} ORDER BY (tingkat >= 2) DESC, random() LIMIT ${n}`));
    const soal = parts.flat();
    const token = await buatToken({ tipe: 'sim', uid: u.id, ids: soal.map((s) => s.id) }, '3h');
    return Response.json({ soal, token });
  } catch (e) { return galat(e?.message === 'AUTH_SECRET' ? pesanGalat(e) : 'Database belum siap. Cek DATABASE_URL lalu jalankan npm run seed.', 500); }
}
