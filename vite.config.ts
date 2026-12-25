import { defineConfig, type Plugin, type ViteDevServer } from 'vite';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import published from './scripts/published-images.json' with { type: 'json' };
import { validateOwnerEnvelope } from './src/owner-profile-envelope';

const profileBytes = readFileSync(new URL('./config/owner-profile.json', import.meta.url));
const profile = validateOwnerEnvelope(JSON.parse(profileBytes.toString('utf8')));
const profileDigest = createHash('sha256').update(profileBytes).digest('hex');
if (process.env.VALET_OWNER_PROFILE_SHA256 && process.env.VALET_OWNER_PROFILE_SHA256 !== profileDigest) {
  throw new Error('The owner-profile bytes differ from the approved config-sync input.');
}

function ownerProfileAsset(): Plugin {
  return {
    name: 'encrypted-owner-profile',
    apply: 'build',
    generateBundle() {
      if (profile.revision) this.emitFile({ type: 'asset', fileName: `owner-profile-${profileDigest}.json`, source: profileBytes });
    },
  };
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
  define: {
    __VALET_OWNER_PROFILE_REVISION__: JSON.stringify(profile.revision),
    __VALET_OWNER_PROFILE_DIGEST__: JSON.stringify(profileDigest),
  },
  plugins: [publishedImages(), ownerProfileAsset()],
  build: { outDir: process.env.VALET_BUILD_OUT_DIR || 'dist' },
  server: { watch: { ignored: ['**/.local/**'] } },
});
