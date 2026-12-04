import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function apiDevPlugin(env) {
  return {
    name: 'api-dev-server',
    configureServer(server) {
      // Inject env into process.env for local handlers
      Object.assign(process.env, env);

      server.middlewares.use(async (req, res, next) => {
        // 1. Handle Chatbot API (/api/chat)
        if (['/api/chat', '/api/metrics', '/api/callback'].includes(req.url?.split('?')[0])) {
          const handlers = {
            '/api/chat': () => import('./api/chat.js'),
            '/api/metrics': () => import('./api/metrics.js'),
            '/api/callback': () => import('./api/callback.js'),
          };
          const { default: handler } = await handlers[req.url.split('?')[0]]();

          let body = '';
          req.on('data', (chunk) => { body += chunk; });
          req.on('end', async () => {
            try {
              req.body = body ? JSON.parse(body) : {};
            } catch (e) {
              req.body = {};
            }

            res.status = (code) => { res.statusCode = code; return res; };
            res.json = (data) => {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(data));
              return res;
            };
            res.send = (data) => {
              res.end(data);
              return res;
            };

            try {
              await handler(req, res);
            } catch (err) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        // 2. Handle Text-to-Speech API (/api/tts)
        if (req.url?.startsWith('/api/tts')) {
          const ttsModule = await import('./api/tts.js');
          const ttsHandler = ttsModule.default;

          let body = '';
          req.on('data', (chunk) => { body += chunk; });
          req.on('end', async () => {
            try {
              req.body = body ? JSON.parse(body) : {};
            } catch (e) {
              req.body = {};
            }

            res.status = (code) => { res.statusCode = code; return res; };
            res.json = (data) => {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(data));
              return res;
            };
            res.send = (data) => {
              res.end(data);
              return res;
            };

            try {
              await ttsHandler(req, res);
            } catch (err) {
              res.statusCode = 500;
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }
        next();
      });
    },
  };
}

// FEAT-007 (ADR-008, PR-2.4): `vite preview` only. Mirrors Vercel cleanUrls with no SPA catch-all, so local checks
// see production-like HTML: an extensionless HTML request gets dist/<path>/index.html (200) when that file exists,
// otherwise dist/404.html with status 404. Changes nothing in dist/ and nothing in the `vite` dev server.
function previewCleanUrls() {
  return {
    name: 'preview-clean-urls',
    configurePreviewServer(server) {
      const outDir = path.resolve(server.config.root, server.config.build.outDir);
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        let pathname;
        try {
          pathname = decodeURIComponent((req.url || '/').split(/[?#]/)[0]);
        } catch {
          return next();
        }
        if (pathname.startsWith('/api/')) return next();
        const extension = path.posix.extname(pathname);
        if (extension && extension !== '.html') return next();
        if (!extension && !(req.headers.accept || '').includes('text/html')) return next();
        // A missing *.html file is a 404 too (Vercel has no SPA fallback); an existing one is served by Vite as usual.
        const routePath = pathname.replace(/\/+$/, '');
        const candidate = extension
          ? path.resolve(outDir, `.${routePath}`)
          : path.resolve(outDir, `.${routePath}`, 'index.html');
        // Never serve outside dist/ (path traversal guard).
        const found = candidate.startsWith(outDir + path.sep) && fs.existsSync(candidate);
        if (found && extension) return next();
        const file = found ? candidate : path.join(outDir, '404.html');
        if (!fs.existsSync(file)) return next();
        res.statusCode = found ? 200 : 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(req.method === 'HEAD' ? undefined : fs.readFileSync(file));
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), apiDevPlugin(env), previewCleanUrls()],
    server: {
      port: 3000,
      open: false,
      fs: {
        deny: ['scratch/**'],
      },
    },
    optimizeDeps: {
      entries: ['index.html'],
    },
  };
});

