import { describe, expect, it } from 'vitest';
import { findInlineCode, internalPaths } from '../../scripts/check-dist';

describe('findInlineCode', () => {
  it('aceita arquivos externos e JSON-LD', () => {
    const html =
      '<script src="/a.js"></script><script type="application/ld+json">{"a":1}</script>';
    expect(findInlineCode(html)).toEqual([]);
  });

  it.each([
    ['<script>alert(1)</script>', 'script inline'],
    ['<style>a{}</style>', 'tag <style>'],
    ['<td style="text-align:center">x</td>', 'atributo style'],
    ['<a onclick="x()">x</a>', 'manipulador de evento inline'],
  ])('detecta %s', (html, problem) => {
    expect(findInlineCode(html)).toContain(problem);
  });

  it('ignora código mostrado como texto', () => {
    expect(findInlineCode('<code>&lt;p style="x"&gt;</code>')).toEqual([]);
  });
});

it('internalPaths ignora links externos, âncoras e repetições', () => {
  const html =
    '<a href="/about/">a</a><a href="/about/#topo">b</a><a href="#x">c</a>' +
    '<a href="https://example.com/">d</a><a href="//example.com/">e</a><img src="/og.png">';
  expect(internalPaths(html)).toEqual(['/about/', '/og.png']);
});
