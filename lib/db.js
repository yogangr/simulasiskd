import { neon } from '@neondatabase/serverless';
export const sql = neon(process.env.DATABASE_URL);
let ok;
// Menyiapkan tabel hasil (dan kolom peringkat) secara otomatis, aman dijalankan berulang.
export const siap = () => ok || (ok = (async () => {
  try {
    await sql`CREATE TABLE IF NOT EXISTS hasil (id serial PRIMARY KEY, kategori text, skor int, maks int, detik int, dibuat timestamptz DEFAULT now())`;
    await sql`ALTER TABLE hasil ADD COLUMN IF NOT EXISTS nama text, ADD COLUMN IF NOT EXISTS skor_twk int, ADD COLUMN IF NOT EXISTS skor_tiu int, ADD COLUMN IF NOT EXISTS skor_tkp int`;
  } catch (e) { ok = undefined; }
})());
