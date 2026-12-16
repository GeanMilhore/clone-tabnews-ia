import fs from 'node:fs/promises';
import { getMimeType, resolveFotoPath } from '../../../lib/fotos';

export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  const { filename } = await params;
  let decodedName;
  try {
    decodedName = decodeURIComponent(filename);
  } catch {
    return new Response('Invalid filename.', { status: 400 });
  }

  const filePath = resolveFotoPath(decodedName);
  if (!filePath) {
    return new Response('Access denied.', { status: 403 });
  }

  try {
    const stats = await fs.stat(filePath);
    if (!stats.isFile()) {
      return new Response('File not found.', { status: 404 });
    }

    const fileBuffer = await fs.readFile(filePath);
    return new Response(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': getMimeType(filePath),
        'Content-Length': String(stats.size),
        'Cache-Control': 'no-cache',
      },
    });
  } catch {
    return new Response('File not found.', { status: 404 });
  }
}
