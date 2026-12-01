import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
const kunci = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error('AUTH_SECRET');
  return new TextEncoder().encode(s);
};
export const galat = (m, s = 400) => Response.json({ error: m }, { status: s });
export const pesanGalat = (e) => (e?.message === 'AUTH_SECRET' ? 'AUTH_SECRET belum diatur (minimal 32 karakter) di .env.local.' : 'Terjadi kesalahan server.');
export async function buatSesi(u) {
  const t = await new SignJWT({ id: u.id, nama: u.nama }).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('30d').sign(kunci());
  (await cookies()).set('sesi', t, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 30 });
}
export const buatToken = (p, exp = '3h') => new SignJWT(p).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setJti(crypto.randomUUID()).setExpirationTime(exp).sign(kunci());
export async function bacaToken(t) { try { return (await jwtVerify(String(t || ''), kunci())).payload; } catch { return null; } }
export async function hapusSesi() { (await cookies()).delete('sesi'); }
export async function getUser() {
  try {
    const t = (await cookies()).get('sesi')?.value;
    if (!t) return null;
    const { payload } = await jwtVerify(t, kunci());
    return { id: payload.id, nama: payload.nama };
  } catch { return null; }
}
