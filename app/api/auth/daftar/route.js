import bcrypt from 'bcryptjs';
import { sql, siap } from '@/lib/db';
import { buatSesi, galat, pesanGalat } from '@/lib/auth';
import { ipDari, terlalu, catat } from '@/lib/batas';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const nama = String(b.nama || '').trim(), email = String(b.email || '').trim().toLowerCase(), sandi = String(b.sandi || '');
  if (nama.length < 3 || nama.length > 30) return galat('Nama harus 3–30 karakter.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) return galat('Format email tidak valid.');
  if (sandi.length < 8 || sandi.length > 72) return galat('Kata sandi harus 8–72 karakter.');
  try {
    await siap();
    const ip = ipDari(req);
    if (await terlalu('daftar:' + ip, 10, 60)) return galat('Terlalu banyak pendaftaran dari jaringan ini. Coba lagi nanti.', 429);
    await catat('daftar:' + ip);
    const hash = await bcrypt.hash(sandi, 10);
    const r = await sql`INSERT INTO pengguna (nama, email, sandi_hash) VALUES (${nama}, ${email}, ${hash}) ON CONFLICT (email) DO NOTHING RETURNING id`;
    if (!r.length) return galat('Email sudah terdaftar. Silakan masuk.', 409);
    await buatSesi({ id: r[0].id, nama });
    return Response.json({ ok: true });
  } catch (e) { return galat(pesanGalat(e), 500); }
}
