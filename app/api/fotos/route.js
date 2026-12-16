import { NextResponse } from 'next/server';
import { listFotos } from '../../../lib/fotos';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const fotos = listFotos();
    return NextResponse.json(
      { fotos, folder: '/fotos' },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to read the /fotos folder.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
