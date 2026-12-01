import { sql } from '@/lib/db';
export const ipDari = (req) => (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'tak-dikenal';
export async function terlalu(kunci, maks, menit) {
  const r = await sql`SELECT count(*)::int AS n FROM percobaan WHERE kunci = ${kunci} AND waktu > now() - (${menit}::int * interval '1 minute')`;
  return r[0].n >= maks;
}
export async function catat(kunci) {
  await sql`INSERT INTO percobaan (kunci) VALUES (${kunci})`;
  await sql`DELETE FROM percobaan WHERE waktu < now() - interval '1 day'`;
}
