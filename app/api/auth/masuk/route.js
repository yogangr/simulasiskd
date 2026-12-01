import bcrypt from 'bcryptjs';
import { sql, siap } from '@/lib/db';
import { buatSesi, galat, pesanGalat } from '@/lib/auth';
import { ipDari, terlalu, catat } from '@/lib/batas';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const email = String(b.email || '').trim().toLowerCase(), sandi = String(b.sandi || '');
  try {
    await siap();
    const ip = ipDari(req);
    if ((await terlalu('masuk:' + email, 5, 15)) || (await terlalu('masukip:' + ip, 20, 15))) return galat('Terlalu banyak percobaan. Coba lagi dalam 15 menit.', 429);
    const r = await sql`SELECT id, nama, sandi_hash FROM pengguna WHERE email = ${email}`;
    const cocok = r[0] ? await bcrypt.compare(sandi, r[0].sandi_hash) : false;
    if (!cocok) { await catat('masuk:' + email); await catat('masukip:' + ip); }
    if (!cocok) return galat('Email atau kata sandi salah.', 401);
    await buatSesi({ id: r[0].id, nama: r[0].nama });
    return Response.json({ ok: true });
  } catch (e) { return galat(pesanGalat(e), 500); }
}
