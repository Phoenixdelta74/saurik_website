// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// P-06 local harness: serves the repository's api/chat.js handler on an ephemeral 127.0.0.1 port.
// Started by lib.cjs with all LLM/provider environment variables removed, so only fixed
// api/_lib/publicFaq.js answers can succeed; anything else returns the handler's own error.
// Each request gets a distinct synthetic client key so the per-instance rate limiter (20/window)
// does not interfere with long QA sessions. No external network calls are made by this harness.
const http = require('node:http');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const leaked = Object.keys(process.env).filter((k) => /API_KEY|OPENAI|OPENROUTER|ANTHROPIC|GROQ|GEMINI/i.test(k));
  if (leaked.length) { console.error('provider env present, refusing:', leaked); process.exit(2); }
  const { default: handler } = await import(pathToFileURL(path.resolve(__dirname, '../../../../../../../api/chat.js')).href);
  let n = 0;
  const server = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', async () => {
      try { req.body = raw ? JSON.parse(raw) : {}; } catch { req.body = {}; }
      req.headers['x-forwarded-for'] = `10.0.0.${(n++ % 250) + 1}`;
      delete req.headers.origin;
      res.status = (code) => { res.statusCode = code; return res; };
      res.json = (obj) => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(obj)); return res; };
      try { await handler(req, res); } catch (e) { res.statusCode = 599; res.end(JSON.stringify({ harnessError: String(e) })); }
    });
  });
  server.listen(0, '127.0.0.1', () => console.log('PORT ' + server.address().port));
})();
