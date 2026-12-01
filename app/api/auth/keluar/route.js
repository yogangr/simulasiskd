import { hapusSesi } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function POST() { await hapusSesi(); return Response.json({ ok: true }); }
