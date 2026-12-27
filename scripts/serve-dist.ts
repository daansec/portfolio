/** Serve dist/ localmente aplicando public/_headers, para testar a CSP real. */
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';

const root = resolve(process.env['DIST_DIR'] ?? 'dist');
const port = Number(process.env['PORT'] ?? 4321);
const types: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
};

interface Rule {
  prefix: string;
  headers: [string, string][];
}

const rules: Rule[] = [];
for (const line of (await readFile(resolve(root, '_headers'), 'utf8')).split('\n')) {
  if (line.startsWith('/')) {
    rules.push({ prefix: line.trim().replace(/\*$/, ''), headers: [] });
  } else if (line.trim() !== '') {
    const at = line.indexOf(':');
    rules.at(-1)?.headers.push([line.slice(0, at).trim(), line.slice(at + 1).trim()]);
  }
}

function find(pathname: string): string {
  const file = resolve(root, `.${decodeURIComponent(pathname)}`);
  if (file !== root && !file.startsWith(root + sep)) throw new Error('fora de dist/');
  return extname(file) === '' ? resolve(file, 'index.html') : file;
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');
  let file: string;
  let body: Buffer;
  try {
    file = find(pathname);
    body = await readFile(file);
  } catch {
    res.statusCode = 404;
    file = resolve(root, '404.html');
    body = await readFile(file);
  }
  for (const rule of rules) {
    if (!pathname.startsWith(rule.prefix)) continue;
    for (const [name, value] of rule.headers) res.setHeader(name, value);
  }
  res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
  res.end(body);
}).listen(port, '127.0.0.1', () => {
  console.log(`http://localhost:${port}`);
});
