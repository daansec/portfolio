# Portfólio de Daniel Castro

Site estático de tecnologia e cibersegurança, feito com Astro, TypeScript, Tailwind CSS e Markdown.

**Status:** no ar em <https://danielcastrosec.com.br>, em versão enxuta. Veja o [plano](PLAN.md).

## Requisitos

- Node.js 24 (mínimo 22.23.4)
- pnpm 10

## Como rodar

```bash
corepack enable
pnpm install
pnpm dev
```

O site abre em `http://localhost:4321`.

## Comandos

| Comando        | O que faz                                                    |
| -------------- | ------------------------------------------------------------ |
| `pnpm dev`     | Servidor de desenvolvimento                                  |
| `pnpm build`   | Gera o site em `dist/`                                       |
| `pnpm preview` | Serve `dist/` com os cabeçalhos de segurança reais           |
| `pnpm verify`  | Roda formatação, lint, tipos, testes, build e acessibilidade |

Antes do primeiro `pnpm verify`, instale o navegador de testes: `pnpm exec playwright install chromium`.

## Conteúdo

Projetos, labs e writeups são arquivos Markdown em `src/content/`. Veja o passo a passo em [CONTEUDO.md](CONTEUDO.md).

## Segurança

Os cabeçalhos ficam em `public/_headers`. A CSP não permite código inline, e `pnpm check:dist` falha se o build gerar algum.

## Revisão visual

`/styleguide/` e `/styleguide/article/` mostram os componentes com textos de exemplo. Só existem em `pnpm dev` e nos testes, nunca no site publicado.

## Publicação

Cada commit na `main` publica o site sozinho: a Cloudflare baixa o código, gera a pasta `dist/`, roda `pnpm check:dist` e só então atualiza <https://danielcastrosec.com.br>. Se a checagem falhar, a versão anterior continua no ar.

Seções sem conteúdo publicado não geram página nem aparecem no menu.
