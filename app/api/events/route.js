import fs from 'node:fs';
import { ensureFotosDir, FOTOS_DIR } from '../../../lib/fotos';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const hasFotosDir = ensureFotosDir();

  const encoder = new TextEncoder();
  let watcher = null;
  let watchTimer = null;

  const cleanup = () => {
    if (watchTimer) {
      clearTimeout(watchTimer);
      watchTimer = null;
    }
    if (watcher) {
      watcher.close();
      watcher = null;
    }
  };

  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode('retry: 3000\n\n'));

      if (hasFotosDir) {
        try {
          watcher = fs.watch(FOTOS_DIR, () => {
            if (watchTimer) clearTimeout(watchTimer);
            watchTimer = setTimeout(() => {
              try {
                controller.enqueue(encoder.encode('event: fotos-updated\ndata: {}\n\n'));
              } catch {
                cleanup();
              }
            }, 180);
          });
        } catch {
          // Fallback: client still refreshes on reload or manual button if fs.watch is unavailable.
        }
      }

      request.signal.addEventListener('abort', () => {
        cleanup();
        try {
          controller.close();
        } catch {
          // Stream already closed
        }
      });
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
