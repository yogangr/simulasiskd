import { neon } from '@neondatabase/serverless';
export const sql = neon(process.env.DATABASE_URL);
let ok;
// Menyiapkan tabel secara otomatis, aman dijalankan berulang.
export const siap = () => ok || (ok = (async () => {
  try {
    await sql`CREATE TABLE IF NOT EXISTS soal (id serial PRIMARY KEY, kategori text NOT NULL, pertanyaan text NOT NULL, opsi jsonb NOT NULL, kunci int, skor jsonb, pembahasan text)`;
    await sql`ALTER TABLE soal ADD COLUMN IF NOT EXISTS gambar text, ADD COLUMN IF NOT EXISTS tingkat int NOT NULL DEFAULT 2`;
    await sql`CREATE TABLE IF NOT EXISTS pengguna (id serial PRIMARY KEY, nama text NOT NULL, email text UNIQUE NOT NULL, sandi_hash text NOT NULL, dibuat timestamptz DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS hasil (id serial PRIMARY KEY, kategori text, skor int, maks int, detik int, dibuat timestamptz DEFAULT now())`;
    await sql`ALTER TABLE hasil ADD COLUMN IF NOT EXISTS nama text, ADD COLUMN IF NOT EXISTS skor_twk int, ADD COLUMN IF NOT EXISTS skor_tiu int, ADD COLUMN IF NOT EXISTS skor_tkp int, ADD COLUMN IF NOT EXISTS pengguna_id int REFERENCES pengguna(id) ON DELETE SET NULL, ADD COLUMN IF NOT EXISTS token_id text UNIQUE`;
    await sql`CREATE TABLE IF NOT EXISTS percobaan (kunci text NOT NULL, waktu timestamptz DEFAULT now())`;
    await sql`CREATE INDEX IF NOT EXISTS percobaan_idx ON percobaan (kunci, waktu)`;
    await sql`CREATE TABLE IF NOT EXISTS progres_materi (pengguna_id int NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE, bab_id text NOT NULL, PRIMARY KEY (pengguna_id, bab_id))`;
  } catch (e) { ok = undefined; }
})());
