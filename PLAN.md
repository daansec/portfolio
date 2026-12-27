# PLAN.md: Portfólio de Daniel Castro

Portfólio pessoal de tecnologia e cibersegurança.

| | |
|---|---|
| **Etapa** | 5: páginas, em versão enxuta |
| **Status** | Publicado em 27/12/2026, em versão enxuta (Home, About e Contact) |
| **Data** | 26/12/2026 |

---

## 1. Objetivo e princípios

O site precisa responder rápido a três perguntas de um recrutador ou colega técnico: quem é o Daniel, o que ele sabe fazer e onde está a prova. A prova está em Projects, Labs e Writeups, e o resto do site conduz até lá.

1. **Estático por padrão.** Sem servidor, banco ou login, há pouco para atacar e pouco para manter.
2. **HTML primeiro.** Todo conteúdo e toda navegação funcionam sem JavaScript.
3. **O site é parte do portfólio.** Cabeçalhos, CI e repositório devem resistir à inspeção de quem é da área.
4. **Terminal como linguagem, não fantasia.** Prompt, caminho e status mostram informação real. Ficam fora chuva de "Matrix", glitch, digitação falsa e scanlines.
5. **Nada inventado.** Sem barras de "90% Linux", métricas ou certificações fictícias. Conteúdo pendente fica marcado como pendente e não vai ao ar.

---

## 2. Decisões que preciso de você

Se você aprovar sem comentar, sigo com o padrão indicado.

| # | Decisão | Padrão proposto | Impacto |
|---|---|---|---|
| D1 | Idioma | Conteúdo em pt-BR, com URLs e nomes de seção em inglês | Versão bilíngue dobra o trabalho editorial |
| D2 | Hospedagem | Cloudflare (Workers Static Assets) | Precisa aceitar cabeçalhos HTTP próprios (seção 7) |
| D3 | Domínio | **Definido:** `danielcastrosec.com.br` | URL canônica: `https://danielcastrosec.com.br`; falta redirecionar o endereço com `www` |
| D4 | Contato | Links e e-mail, sem formulário | Formulário exige backend, antispam e tratamento de dados pessoais (LGPD) |
| D5 | Repositório | Público, na conta GitHub `daansec` (já criada) | O código vira evidência, mas o histórico fica visível |
| D6 | Analytics | Nenhum no lançamento | Evita cookies, banner e scripts de terceiros |

**Perfis definidos:** GitHub e Instagram, ambos `daansec`. Se mudarem, basta atualizar `src/config/site.ts`. O nome em destaque no site é Daniel Castro.

**Material que só você pode fornecer:** cargo ou foco atual, bio, projetos reais, labs, writeups, certificações, e-mail público, LinkedIn e, se quiser, currículo e foto.

---

## 3. Stack

Versões consultadas no npm em 26/12/2026. As exatas serão fixadas no lockfile.

| Camada | Escolha | Motivo |
|---|---|---|
| Runtime | Node 24 LTS | Astro 7 exige Node 22.23.4 ou superior; o 24 tem suporte por mais tempo |
| Pacotes | pnpm | Lockfile rígido e bloqueio de scripts de instalação |
| Framework | Astro 7.5, `output: 'static'` | HTML estático, zero JS por padrão |
| Linguagem | **TypeScript 6.0**, modo `strictest` | Ver nota abaixo |
| CSS | Tailwind CSS 4.3 via `@tailwindcss/vite` | Tokens definidos em CSS com `@theme` |
| Conteúdo | Markdown + Content Collections (Zod 4) | Frontmatter inválido quebra o build, não a página |
| Destaque de código | Prism, no build | Usa classes CSS, compatível com CSP restrita |
| Fontes | `@fontsource-variable/*` | Hospedadas no próprio site |
| Extras | `@astrojs/sitemap`, `@astrojs/rss` | SEO e feed de writeups |
| Qualidade | ESLint, Prettier, `astro check`, Vitest, Playwright, axe, Lighthouse CI | Seção 10 |

**Atenções técnicas**

- **TypeScript 7 ainda não.** A versão mais recente é a 7.1, mas `@astrojs/check` aceita só 5.x ou 6.x, e `typescript-eslint` exige versão menor que 6.1. A 6.0 atende aos dois.
- **Acessibilidade no lint.** `eslint-plugin-jsx-a11y` não declara suporte ao ESLint 10. Usaremos `eslint-plugin-jsx-a11y-x`, aceito pelo plugin do Astro.
- **Markdown no Astro 7.** O processador padrão agora é o Sätteri. Plugins remark e rehype não funcionam direto nele, então evitaremos depender deles.
- **HTML mais estrito.** O compilador do Astro 7 falha com tags não fechadas e remove espaços entre elementos inline conforme as regras do JSX.
- **Sem MDX, React ou biblioteca de animação.** Nenhuma página prevista precisa deles.

---

## 4. Arquitetura

```text
 src/content/*.md ──► schemas Zod ──► páginas Astro ──► dist/ (HTML, CSS, fontes)
                       (validação)     (componentes)           │
                                                               ▼
 git push ──► CI: lint, tipos, testes, auditoria ──► aprovação ──► CDN + cabeçalhos
```

**Camadas**, com dependência em um só sentido:

`pages` → `layouts` → `components` → `lib` / `config`

- **pages:** definem rota, buscam dados e compõem. Sem estilo próprio relevante.
- **components:** recebem props tipadas e não consultam coleções.
- **lib:** funções puras e testáveis (ordenação, filtro de rascunhos, datas, tempo de leitura).
- **content:** só Markdown e imagens. Texto editorial não fica dentro de componente.

**JavaScript no cliente.** Só dois aprimoramentos, em arquivos externos: copiar bloco de código e marcar a seção atual no índice do writeup. O menu mobile usa a API nativa `popover`. Não usaremos `<ClientRouter />`: a documentação do Astro o declara incompatível com a CSP, e a navegação comum já é rápida em site estático.

### 4.1 Rotas

| Rota | Conteúdo |
|---|---|
| `/` | Apresentação, foco atual, projetos em destaque, writeups recentes |
| `/about` | Trajetória, competências ligadas a evidências, certificações, ferramentas |
| `/projects`, `/projects/[slug]` | Lista e estudo de caso |
| `/labs`, `/labs/[slug]` | Ambientes e experimentos |
| `/writeups`, `/writeups/[slug]` | Lista e artigo com índice |
| `/tags/[tag]` | Páginas estáticas de filtro, sem JavaScript |
| `/contact` | Canais, chave PGP opcional |
| `/404` | Erro com caminhos de volta |
| `/rss.xml`, `/sitemap-index.xml`, `/robots.txt` | Gerados no build |
| `/.well-known/security.txt` | Canal para reporte de vulnerabilidades (RFC 9116) |

### 4.2 Diferença entre as três seções

| Seção | Pergunta que responde | Exemplo de formato |
|---|---|---|
| **Projects** | O que construí? | Problema, decisão, resultado, repositório |
| **Labs** | O que montei para aprender? | Topologia, objetivo, passos, aprendizado |
| **Writeups** | Como resolvi ou analisei algo? | Reconhecimento, análise, causa, mitigação |

### 4.3 Modelo de conteúdo

Campos comuns: `title`, `summary` (até 160 caracteres), `publishedAt`, `updatedAt?`, `tags[]`, `draft` (padrão `true`). Imagens entram no próprio texto; o campo `cover` foi retirado por não ter uso no layout.

| Coleção | Campos específicos |
|---|---|
| `projects` | `status` (active, completed, archived), `role`, `stack[]`, `repoUrl?`, `demoUrl?`, `featured` |
| `labs` | `category` (network, blue-team, red-team, cloud, linux), `difficulty`, `environment[]`, `objectives[]` |
| `writeups` | `platform`, `category`, `difficulty`, `disclosure` (retired, authorized, own-lab), `tools[]` |

- `draft: true` por padrão evita publicar por engano. O build de produção exclui rascunhos.
- URLs externas precisam ser `https://`.
- `disclosure` é obrigatório: sem base para publicar, o writeup não compila.

---

## 5. Estrutura de diretórios

```text
portfolio/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                 # lint, tipos, testes, auditoria
│   │   └── deploy.yml             # só após aprovação manual
│   └── dependabot.yml
├── public/
│   ├── .well-known/security.txt
│   ├── _headers                   # CSP e demais cabeçalhos
│   ├── favicon.svg
│   └── robots.txt
├── src/
│   ├── assets/images/             # otimizadas no build
│   ├── components/
│   │   ├── ui/                    # Button, Tag, Badge, Card, Callout, Field
│   │   ├── layout/                # Header, PathBar, MobileNav, StatusLine, SkipLink
│   │   ├── content/               # EntryList, EntryRow, TableOfContents, Prose, CodeBlock
│   │   └── seo/                   # BaseHead, JsonLd
│   ├── config/
│   │   ├── site.ts                # nome, URL, descrição, redes
│   │   └── navigation.ts
│   ├── content/
│   │   ├── projects/
│   │   ├── labs/
│   │   └── writeups/
│   ├── layouts/
│   │   ├── BaseLayout.astro
│   │   ├── PageLayout.astro
│   │   └── ArticleLayout.astro
│   ├── lib/                       # content.ts, dates.ts, reading-time.ts
│   ├── pages/
│   │   ├── index.astro
│   │   ├── about.astro
│   │   ├── contact.astro
│   │   ├── 404.astro
│   │   ├── rss.xml.ts
│   │   ├── projects/              # index.astro, [slug].astro
│   │   ├── labs/                  # index.astro, [slug].astro
│   │   ├── writeups/              # index.astro, [slug].astro
│   │   └── tags/                  # [tag].astro
│   ├── scripts/                   # copy-code.ts, toc-highlight.ts
│   ├── styles/
│   │   ├── global.css             # imports, base, foco
│   │   ├── tokens.css             # @theme
│   │   └── prism.css
│   └── content.config.ts          # schemas Zod
├── tests/
│   ├── unit/
│   └── e2e/                       # navegação, axe, cabeçalhos
├── astro.config.ts
├── eslint.config.js
├── tsconfig.json
├── package.json
├── pnpm-lock.yaml
├── LICENSE
├── PLAN.md
└── README.md
```

**Convenções:** componentes em `PascalCase`; demais arquivos e slugs em `kebab-case`; alias `@/` para `src/`; Conventional Commits; um componente só é extraído quando usado duas vezes ou quando isola complexidade real.

---

## 6. Design system

### 6.1 Direção

Superfícies planas, bordas finas e muito espaço vazio. A referência ao terminal se concentra em dois elementos funcionais:

- **PathBar**, no topo: breadcrumb em forma de caminho, com cada trecho clicável.
- **StatusLine**, no rodapé do artigo: como a barra do tmux ou do vim, com dados reais (seção, data, tempo de leitura).

```text
┌──────────────────────────────────────────────────────────────┐
│ daniel@castro:~/writeups        about projects labs writeups │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  Título em Space Grotesk                                     │
│  Resumo em Inter, texto secundário                           │
│                                                              │
│  2026-12-10   Título do writeup               linux  medium  │
│  2026-11-28   Título do writeup               web    easy    │
│                                                              │
├──────────────────────────────────────────────────────────────┤
│ writeups │ 2 entradas │ atualizado em 2026-12-10             │
└──────────────────────────────────────────────────────────────┘
```

Listas usam linhas no estilo `ls -l`, não grades de cards idênticos. Cards ficam reservados aos projetos em destaque.

### 6.2 Cores

| Token | Valor | Uso | Contraste no fundo | Na superfície |
|---|---|---|---|---|
| `bg` | `#0D1117` | Fundo | – | – |
| `surface` | `#161B22` | Cards, código, cabeçalho | – | – |
| `text` | `#E6EDF3` | Texto principal | 16,0:1 | 14,6:1 |
| `muted` | `#8B949E` | Texto secundário | 6,2:1 | 5,6:1 |
| `accent` | `#3FB950` | Links, foco, ação principal | 7,4:1 | 6,8:1 |

Sua paleta passa no WCAG AA (4,5:1) para texto em todas essas combinações. Proponho seis complementos, todos sujeitos à sua aprovação:

| Token | Valor | Uso | Contraste no fundo |
|---|---|---|---|
| `surface-raised` | `#21262D` | Hover, código inline | – |
| `border` | `#30363D` | Divisória decorativa | 1,6:1 |
| `border-strong` | `#6E7681` | Borda de controle interativo | 4,1:1 |
| `accent-hover` | `#56D364` | Hover do destaque | 9,8:1 |
| `warning` | `#D29922` | Avisos | 7,5:1 |
| `danger` | `#F85149` | Erros | 5,6:1 |

**Regras**

- Texto sobre verde é sempre `#0D1117` (7,4:1). Branco sobre esse verde dá só 2,5:1 e está proibido.
- `border` nunca é a única pista de que algo é interativo: não alcança os 3:1 exigidos.
- Verde significa ação, link ou estado ativo. Não é cor decorativa.
- Cor nunca é o único sinal: links no texto são sublinhados e status têm rótulo.
- Somente tema escuro, com `color-scheme: dark`.

### 6.3 Tipografia

| Família | Papel | Pesos |
|---|---|---|
| Space Grotesk | Títulos | 500, 700 |
| Inter | Corpo e interface | 400, 500, 600 |
| JetBrains Mono | Código, PathBar, StatusLine, datas, tags | 400, 500 |

| Token | Tamanho | Altura de linha | Uso |
|---|---|---|---|
| `display` | `clamp(2.25rem, 1.6rem + 2.8vw, 3.75rem)` | 1.05 | Nome na Home |
| `h1` | `clamp(1.875rem, 1.5rem + 1.6vw, 2.75rem)` | 1.15 | Título de página |
| `h2` | `1.5rem` | 1.25 | Seção |
| `h3` | `1.25rem` | 1.35 | Subseção |
| `body` | `1rem` | 1.65 | Interface |
| `prose` | `1.0625rem` | 1.75 | Artigos |
| `small` | `0.875rem` | 1.5 | Metadados (mínimo do site) |

Coluna de leitura de até 68 caracteres. JetBrains Mono não é usada em parágrafos longos. Títulos em caixa normal.

### 6.4 Espaço, forma e movimento

| Item | Definição |
|---|---|
| Espaçamento | Base 4 px: 4, 8, 12, 16, 24, 32, 48, 64, 96 |
| Larguras | Conteúdo 1120 px; artigo 720 px, mais índice de 240 px |
| Raios | 4 px em controles, 8 px em cards e código |
| Elevação | Mudança de superfície e borda, sem sombra nem brilho neon |
| Movimento | 120 a 180 ms em cor e opacidade; desligado com `prefers-reduced-motion` |
| Ícones | SVG inline, traço de 1,5 px, `aria-hidden` quando decorativos |

### 6.5 Tokens (referência)

```css
@theme {
  --color-*: initial; /* remove a paleta padrão do Tailwind */

  --color-bg: #0d1117;
  --color-surface: #161b22;
  --color-surface-raised: #21262d;
  --color-border: #30363d;
  --color-border-strong: #6e7681;
  --color-text: #e6edf3;
  --color-muted: #8b949e;
  --color-accent: #3fb950;
  --color-accent-hover: #56d364;
  --color-warning: #d29922;
  --color-danger: #f85149;

  --font-display: "Space Grotesk Variable", sans-serif;
  --font-sans: "Inter Variable", system-ui, sans-serif;
  --font-mono: "JetBrains Mono Variable", ui-monospace, monospace;
}
```

Zerar a paleta padrão impede o uso acidental de cores fora do sistema.

### 6.6 Componentes

| Componente | Variações | Estados e regras |
|---|---|---|
| Button | primary, secondary, ghost | hover, focus-visible, active, disabled; altura mínima de 44 px |
| Link | inline, nav | sublinhado no texto; `aria-current="page"` na navegação |
| Tag | link, estática | leva a `/tags/[tag]` |
| Badge | status, dificuldade | sempre com texto |
| EntryRow | project, lab, writeup | um link por linha; data com `<time>` |
| Card | projeto em destaque | título é o link, sem links aninhados |
| CodeBlock | com ou sem nome de arquivo | rolagem horizontal focável; cópia anunciada |
| Callout | note, warning, danger | ícone e rótulo |
| PathBar | – | `<nav aria-label="Caminho">` com lista ordenada |
| MobileNav | – | `popover`, fecha com Esc, devolve o foco |

---

## 7. Segurança

### 7.1 Ameaças relevantes a um site estático

| Risco | Controle |
|---|---|
| Dependência comprometida | Lockfile, poucas dependências, scripts de instalação bloqueados, Dependabot, auditoria no CI |
| Conta ou pipeline invadido | MFA com passkey, branch protegida, Actions fixadas por SHA, token com permissão mínima |
| XSS por conteúdo ou script | CSP sem `unsafe-inline`, sem scripts de terceiros, revisão de HTML em Markdown |
| Vazamento em prints e writeups | Checklist editorial (7.3), remoção de EXIF, varredura de segredos |
| Sequestro de domínio | Bloqueio de transferência, DNSSEC, registro CAA |
| Falsificação de e-mail do domínio | SPF, DKIM e DMARC |

### 7.2 Cabeçalhos HTTP

```text
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests
Strict-Transport-Security: max-age=31536000
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Cross-Origin-Opener-Policy: same-origin
```

**Por que CSP por cabeçalho, e não a nativa do Astro.** O recurso `security.csp` gera uma tag `<meta>`, que não suporta `frame-ancestors`. O cabeçalho cobre tudo, desde que não exista nada inline. Consequências:

- `build.inlineStylesheets: 'never'` e `assetsInlineLimit: 0` no Vite.
- Prism no lugar do Shiki, que emite estilos inline e é incompatível com CSP segundo a documentação.
- Atributo `style=""` proibido. O CI examina `dist/` e falha se encontrar script executável ou estilo inline, inclusive vindo de tabelas Markdown com alinhamento (`:--`), que devem usar só `---`.
- A hospedagem precisa permitir cabeçalhos próprios. A Cloudflare permite via `_headers`; o GitHub Pages não, e por isso foi descartado.

HSTS começa sem `includeSubDomains` e `preload`. São difíceis de reverter e só entram quando todos os subdomínios estiverem em HTTPS.

### 7.3 Checklist editorial para Labs e Writeups

- [ ] Alvo próprio, autorizado, ou máquina aposentada cuja plataforma permite publicação
- [ ] Sem flags, credenciais, tokens, cookies ou chaves
- [ ] Sem IP público, domínio interno, nome de cliente ou dado pessoal
- [ ] Prints cobertos com tarja sólida (desfoque pode ser revertido) e sem EXIF
- [ ] Vulnerabilidade real só após correção ou prazo de divulgação combinado
- [ ] Inclui causa raiz e mitigação, não apenas a exploração
- [ ] Topologia do lab doméstico generalizada

---

## 8. Acessibilidade e responsividade

**Meta: WCAG 2.2 nível AA.**

- HTML semântico, um `h1` por página, landmarks e link "Pular para o conteúdo".
- Tudo operável por teclado. Foco visível com contorno de 2 px em `accent`, nunca oculto pelo cabeçalho.
- Alvos de toque de 44 × 44 px na navegação e nos botões.
- Zoom de 200% sem perda e refluxo a 320 px sem rolagem horizontal, exceto em código e tabelas.
- `lang="pt-BR"` na página e `lang="en"` em trechos longos em inglês.
- Símbolos decorativos (`$`, `~`, `│`) ocultos de leitores de tela.
- ASCII art nunca carrega informação sozinha.
- Teste automático cobre só parte dos problemas; haverá revisão manual com teclado e leitor de tela.

| Faixa | Layout |
|---|---|
| Até 639 px | Uma coluna, menu em popover, metadados abaixo do título, PathBar truncada no início |
| 640 a 1023 px | Navegação completa, destaques em duas colunas |
| 1024 px ou mais | Índice fixo ao lado do artigo |

---

## 9. Desempenho e SEO

| Métrica | Orçamento |
|---|---|
| LCP | até 1,8 s em mobile simulado |
| CLS | até 0,05 |
| INP | até 200 ms, em dados de campo |
| JavaScript | até 10 KB comprimido por página |
| CSS | até 20 KB comprimido |
| Fontes no primeiro carregamento | até 150 KB |
| Lighthouse | 95 ou mais nas quatro categorias |

- Fontes variáveis em WOFF2, subconjunto latino, `font-display: swap`. Pré-carregar só Inter e Space Grotesk.
- Imagens em AVIF ou WebP com dimensões definidas. A imagem principal não usa lazy loading.
- Assets com hash em cache longo; HTML sempre revalidado.
- Título, descrição, URL canônica e Open Graph por página; JSON-LD `Person` e `Article`.

São metas de projeto, a confirmar por medição na implementação.

---

## 10. Qualidade e entrega

**Pipeline em cada pull request**

1. `pnpm install --frozen-lockfile`
2. Prettier, ESLint e `astro check`
3. Vitest em `lib/` e schemas
4. Build e verificação de conteúdo inline em `dist/`
5. Playwright e axe em 320, 768 e 1280 px
6. Lighthouse CI com os orçamentos da seção 9
7. Auditoria de dependências, links quebrados e varredura de segredos

**Publicação:** pull request gera prévia não indexada. Produção exige aprovação manual sua, por ambiente protegido no GitHub.

---

## 11. Etapas

Cada etapa termina com sua revisão antes da seguinte.

| Etapa | Entrega | Critério de aceite |
|---|---|---|
| **1. Planejamento** | Este documento | Sua aprovação |
| **2. Fundação** | Projeto, tokens, fontes, CI | Build e lint passam |
| **3. Base visual** | Layouts, navegação, componentes | Você aprova o visual; axe sem violações |
| **4. Conteúdo** | Coleções, listagens, artigos, tags, RSS | Frontmatter inválido quebra o build |
| **5. Páginas** | Home, About, Contact, 404 | Textos reais aprovados por você |
| **6. Endurecimento** | Cabeçalhos, revisão manual, desempenho | Orçamentos e checklist cumpridos |
| **7. Publicação** | Domínio, DNS, deploy | Só com sua autorização expressa |

**Fora do escopo inicial:** busca, comentários, newsletter, área administrativa, tema claro, versão em inglês e terminal interativo.

---

## 12. Riscos

| Risco | Resposta |
|---|---|
| Site pronto sem conteúdo | Mínimo para lançar: 2 projetos, 1 lab e 1 writeup. Seção vazia sai do menu |
| Estética de terminal prejudicar a leitura | Mono só em metadados e código; revisão na etapa 3 |
| Ferramentas atrasadas em relação ao Astro 7 | Versões fixadas e atualização por pull request testado |
| CSP quebrar algo em produção | Testar os cabeçalhos na prévia antes de publicar |

---

## 13. Referências

- [Astro: referência de configuração](https://docs.astro.build/en/reference/configuration-reference/)
- [Astro: atualização para a v7](https://docs.astro.build/en/guides/upgrade-to/v7/)
- [Astro: destaque de sintaxe](https://docs.astro.build/en/guides/syntax-highlighting/)
- [Cloudflare: cabeçalhos em assets estáticos](https://developers.cloudflare.com/workers/static-assets/headers/)
- WCAG 2.2 (W3C) e RFC 9116 (`security.txt`)

---

## Aprovação

- [x] Arquitetura e rotas
- [x] Estrutura de diretórios
- [x] Design system, incluindo as seis cores complementares
- [x] Decisões D1 a D6
- [x] Autorizo o início da etapa 2
