import { sql } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const rows = await sql`SELECT kategori, count(*)::int AS n FROM soal GROUP BY kategori`;
    return Response.json(Object.fromEntries(rows.map((r) => [r.kategori, r.n])));
  } catch { return Response.json({}); }
}
