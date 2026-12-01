import { sql, siap } from '@/lib/db';
import { getUser, bacaToken, galat } from '@/lib/auth';
export const dynamic = 'force-dynamic';
// Skor dihitung di server dari kunci jawaban di database.
export async function POST(req) {
  const u = await getUser();
  if (!u) return galat('Masuk dulu.', 401);
  const b = await req.json().catch(() => ({}));
  const t = await bacaToken(b.token);
  if (!t || t.tipe !== 'sim' || t.uid !== u.id || !Array.isArray(t.ids)) return galat('Sesi simulasi tidak valid atau sudah kedaluwarsa.');
  const detik = Math.floor(Date.now() / 1000) - t.iat;
  if (detik > 6120) return galat('Waktu simulasi sudah habis.');
  const jw = b.jawaban && typeof b.jawaban === 'object' ? b.jawaban : {};
  try {
    await siap();
    const rows = await sql`SELECT id, kategori, kunci, skor, pembahasan FROM soal WHERE id = ANY(${t.ids})`;
    const per = { TWK: 0, TIU: 0, TKP: 0 }, info = {};
    for (const r of rows) {
      const p = jw[r.id];
      const nilai = Number.isInteger(p) && p >= 0 && p < 8 ? (r.skor ? r.skor[p] ?? 0 : p === r.kunci ? 5 : 0) : 0;
      per[r.kategori] += nilai;
      info[r.id] = { kunci: r.kunci, skor: r.skor, pembahasan: r.pembahasan };
    }
    const skor = per.TWK + per.TIU + per.TKP, maks = rows.length * 5;
    const dicatat = detik >= 300; // simulasi yang diakhiri terlalu cepat tidak masuk peringkat
    if (dicatat) {
      const ins = await sql`INSERT INTO hasil (kategori, pengguna_id, nama, skor, maks, detik, skor_twk, skor_tiu, skor_tkp, token_id)
        VALUES ('Simulasi', ${u.id}, ${u.nama}, ${skor}, ${maks}, ${Math.min(detik, 6000)}, ${per.TWK}, ${per.TIU}, ${per.TKP}, ${t.jti})
        ON CONFLICT (token_id) DO NOTHING RETURNING id`;
      if (!ins.length) return galat('Simulasi ini sudah pernah dikirim.', 409);
    }
    return Response.json({ skor, maks, detik: Math.min(detik, 6000), info, dicatat });
  } catch { return galat('Terjadi kesalahan server.', 500); }
}
