---
title: Este site
summary: Um portfólio estático, com o mínimo de JavaScript e regras de segurança conferidas a cada mudança.
publishedAt: 2026-12-27
tags: [web, seguranca, ia]
draft: true
status: active
role: Concepção e direção
stack: [Astro, TypeScript, Tailwind CSS, GitHub Actions, Cloudflare]
repoUrl: https://github.com/daansec/portfolio
featured: true
---

## Problema

Eu queria um endereço próprio para reunir projetos, labs e writeups. E um site sobre segurança precisa, antes de tudo, cuidar da própria segurança.

## Solução

O site é um conjunto de páginas prontas, geradas a partir de arquivos Markdown. Não há servidor de aplicação, banco de dados, login nem formulário, então sobra pouca coisa para atacar.

Quando uma mudança entra no GitHub, duas coisas acontecem ao mesmo tempo:

- A Cloudflare gera as páginas, confere o resultado e publica. Se algo falhar, a versão anterior continua no ar.
- O GitHub Actions roda a bateria completa de testes e avisa se algo quebrou.

## Decisões

- **O mínimo de JavaScript.** O menu, os links e o conteúdo funcionam só com HTML e CSS. A Home tem um script de 5 KB, que desenha o globo. Os artigos têm outros dois, menores: um copia o código, o outro marca no índice a seção que está na tela.
- **Política de conteúdo restrita.** O navegador bloqueia tudo o que não foi liberado. Uma checagem recusa a publicação se aparecer código embutido na página.
- **Fontes no próprio domínio.** Nenhum pedido sai para servidores de terceiros.
- **Rascunho por padrão.** Um texto só vai ao ar quando alguém escreve isso no arquivo.
- **Dependências vigiadas.** O Dependabot procura atualizações toda semana.

## Como foi feito

Usei o Claude, a IA da Anthropic. Eu defini o objetivo, o visual e as prioridades, e aprovei cada etapa. A IA escreveu o código, rodou os testes e configurou a publicação comigo.

## Como conferir

O código é aberto, e os cabeçalhos de segurança aparecem com um comando:

```bash
curl -sI https://danielcastrosec.com.br
```
