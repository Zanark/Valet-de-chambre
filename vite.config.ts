import { defineConfig, type Plugin, type ViteDevServer } from 'vite';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import published from './scripts/published-images.json' with { type: 'json' };

const expectedSpending = process.env.VALET_SPENDING_SHA256;
if (expectedSpending && createHash('sha256')
  .update(readFileSync(new URL('./config/garment-spending.json', import.meta.url))).digest('hex') !== expectedSpending) {
  throw new Error('The spending data differs from the verified Config input.');
}

// A rehearsal checkout can itself live under a parent .local directory.
const stagingPath = fileURLToPath(new URL('./.local', import.meta.url));
function isLocalStaging(filename: string): boolean {
  const relative = path.relative(stagingPath, path.resolve(filename));
  return relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

function publishedImages(): Plugin {
  const images = new Set(published.images.map(image => image.path));
  const install = (server: Pick<ViteDevServer, 'middlewares' | 'config'>, directory = server.config.publicDir) => {
    server.middlewares.use((request, response, next) => {
      if (request.method !== 'GET' && request.method !== 'HEAD') return next();
      let pathname: string;
      try {
        pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
      } catch (error) {
        if (!(error instanceof URIError)) throw error;
        response.statusCode = 400;
        response.end('Invalid image URL.');
        return;
      }
      const prefix = server.config.base;
      const relative = pathname.startsWith(prefix) ? pathname.slice(prefix.length) : pathname.slice(1);
      if (!images.has(relative) || existsSync(path.join(directory, relative))) return next();
      response.writeHead(302, {
        Location: `https://raw.githubusercontent.com/Zanark/Valet-de-chambre/${published.sourceCommit}/public/${relative}`,
        'Cache-Control': 'no-store',
      });
      response.end();
    });
  };
  return { name: 'verified-published-images', configureServer(server) { install(server); },
    configurePreviewServer(server) { install(server, path.resolve(server.config.root, server.config.build.outDir)); } };
}

export default defineConfig({
  base: '/Valet-de-chambre/',
  plugins: [publishedImages()],
  build: { outDir: process.env.VALET_BUILD_OUT_DIR || 'dist' },
  server: { watch: { ignored: isLocalStaging } },
});
