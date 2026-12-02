import { neon } from '@neondatabase/serverless';
import { readFileSync } from 'node:fs';
const sql = neon(process.env.DATABASE_URL);
const data = JSON.parse(readFileSync(new URL('../data/soal.json', import.meta.url)));
await sql`CREATE TABLE IF NOT EXISTS soal (id serial PRIMARY KEY, kategori text NOT NULL, pertanyaan text NOT NULL, opsi jsonb NOT NULL, kunci int, skor jsonb, pembahasan text)`;
await sql`ALTER TABLE soal ADD COLUMN IF NOT EXISTS gambar text, ADD COLUMN IF NOT EXISTS tingkat int NOT NULL DEFAULT 2`;
await sql`CREATE TABLE IF NOT EXISTS hasil (id serial PRIMARY KEY, kategori text, skor int, maks int, detik int, dibuat timestamptz DEFAULT now())`;
await sql`TRUNCATE soal RESTART IDENTITY`;
// Acak urutan opsi tiap soal agar posisi jawaban benar tidak bisa ditebak.
const acak = (n) => { const p = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p; };
for (const x of data) {
  const p = acak(x.o.length), opsi = p.map((i) => x.o[i]);
  const kunci = x.a != null ? p.indexOf(x.a) : null, skor = x.s ? p.map((i) => x.s[i]) : null;
  await sql`INSERT INTO soal (kategori, pertanyaan, opsi, kunci, skor, pembahasan, gambar, tingkat)
    VALUES (${x.k}, ${x.q}, ${JSON.stringify(opsi)}::jsonb, ${kunci}, ${skor ? JSON.stringify(skor) : null}::jsonb, ${x.e}, ${x.g ?? null}, ${x.t ?? 2})`;
}
console.log(`Selesai: ${data.length} soal dimasukkan.`);
