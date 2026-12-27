/**
 * Confere o site gerado antes da publicação:
 * - nenhum script ou estilo inline, que a CSP bloquearia;
 * - nenhum link interno quebrado;
 * - nenhuma página interna de exemplo.
 */
import { existsSync, globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export function findInlineCode(html: string): string[] {
  const problems: string[] = [];

  for (const [, attrs = '', body = ''] of html.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
  )) {
    const isData = /type\s*=\s*["']?application\/(ld\+)?json/i.test(attrs);
    if (!isData && body.trim() !== '') problems.push('script inline');
  }
  if (/<style\b/i.test(html)) problems.push('tag <style>');
  // Texto escapado (&lt;) não casa: só atributos de tags reais.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    if (/\sstyle\s*=/i.test(tag)) problems.push('atributo style');
    if (/\son[a-z]+\s*=/i.test(tag)) problems.push('manipulador de evento inline');
  }
  return problems;
}

/** Caminhos internos usados em href e src, sem âncora nem parâmetros. */
export function internalPaths(html: string): string[] {
  const paths = [...html.matchAll(/\s(?:href|src)="(\/(?!\/)[^"#?]*)/g)];
  return [...new Set(paths.map(([, path = '']) => decodeURI(path)))];
}

function check(root: string): string[] {
  const files = globSync(`${root}/**/*.html`);
  if (files.length === 0) return [`Nenhum HTML em ${root}/. Rode "pnpm build" antes.`];

  const failures = files.flatMap((file) => {
    const html = readFileSync(file, 'utf8');
    const broken = internalPaths(html)
      .filter(
        (path) =>
          !existsSync(join(root, path.endsWith('/') ? `${path}index.html` : path)),
      )
      .map((path) => `link quebrado: ${path}`);
    return [...findInlineCode(html), ...broken].map((problem) => `${file}: ${problem}`);
  });
  if (existsSync(join(root, 'styleguide')))
    failures.push('styleguide não pode ser publicado');
  if (failures.length === 0)
    console.log(`${files.length} páginas conferidas em ${root}/.`);
  return failures;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const failures = check('dist');
  if (failures.length > 0) {
    console.error(failures.join('\n'));
    process.exit(1);
  }
}
