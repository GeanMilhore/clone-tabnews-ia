import fs from 'node:fs';
import path from 'node:path';

export const FOTOS_DIR = path.join(process.cwd(), 'fotos');

const IMAGE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.avif',
  '.bmp',
  '.svg',
]);

const MIME_TYPES = {
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.bmp': 'image/bmp',
  '.ico': 'image/x-icon',
};

export function ensureFotosDir() {
  if (fs.existsSync(FOTOS_DIR)) return true;
  try {
    fs.mkdirSync(FOTOS_DIR, { recursive: true });
    return true;
  } catch {
    // Read-only serverless filesystems (e.g. Vercel /var/task) cannot create directories at runtime.
    return false;
  }
}

function formatFallbackTitle(basename) {
  return basename
    .replace(/^\d+[-_.\s]*/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
}

export function listFotos() {
  if (!ensureFotosDir()) {
    return [];
  }

  let entries;
  try {
    entries = fs.readdirSync(FOTOS_DIR, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = entries.filter((entry) => entry.isFile()).map((entry) => entry.name);

  // Map lowercase txt filenames so matching works even if extension case differs
  const txtMap = new Map();
  for (const file of files) {
    if (path.extname(file).toLowerCase() === '.txt') {
      const base = path.basename(file, path.extname(file)).toLowerCase();
      txtMap.set(base, file);
    }
  }

  const imageFiles = files
    .filter((file) => IMAGE_EXTENSIONS.has(path.extname(file).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' }));

  return imageFiles.map((filename) => {
    const ext = path.extname(filename);
    const basename = path.basename(filename, ext);
    const matchingTxt = txtMap.get(basename.toLowerCase());

    let description = '';
    let hasTextFile = false;

    if (matchingTxt) {
      try {
        const raw = fs.readFileSync(path.join(FOTOS_DIR, matchingTxt), 'utf8');
        description = raw.replace(/^\uFEFF/, '').trim();
        hasTextFile = true;
      } catch {
        description = '';
      }
    }

    return {
      filename,
      basename,
      title: formatFallbackTitle(basename) || basename,
      imageUrl: `/fotos/${encodeURIComponent(filename)}`,
      description,
      hasTextFile,
    };
  });
}

export function resolveFotoPath(filename) {
  const resolved = path.resolve(FOTOS_DIR, filename);
  if (!resolved.startsWith(FOTOS_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

export function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || 'application/octet-stream';
}
