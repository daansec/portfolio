# Como publicar conteúdo

1. Entre na pasta do tipo de conteúdo: `src/content/projects`, `labs` ou `writeups`.
2. Copie o `_modelo.md` e dê um nome curto, sem espaço nem acento. O nome vira o endereço: `rede-virtual.md` abre em `/labs/rede-virtual/`.
3. Preencha o cabeçalho entre os `---` e escreva o texto.
4. Rode `pnpm dev` para ver como ficou. Rascunhos aparecem aqui, mas nunca no site publicado.
5. Passe pela lista abaixo e troque `draft: true` por `draft: false`.

O site monta sozinho as listas, a Home, as tags e o RSS. Se algum campo estiver errado, o build para e mostra o arquivo e o campo.

## Antes de publicar

- [ ] O alvo é meu, foi autorizado, ou é uma máquina aposentada cuja plataforma permite publicação
- [ ] Sem flags, senhas, tokens, cookies ou chaves
- [ ] Sem IP público, domínio interno, nome de cliente ou dado pessoal
- [ ] Prints com tarja sólida nos dados sensíveis (desfoque pode ser revertido) e sem metadados
- [ ] Vulnerabilidade real só depois da correção ou do prazo combinado
- [ ] O texto explica a causa e a correção, não só a exploração

## Dicas de Markdown

- Bloco de código: três crases e o nome da linguagem, como `bash`, `python` ou `ts`.
- Tabelas: use só `---` na linha de separação. `:---:` gera estilo inline, e a segurança do site bloqueia.
- Imagens: salve ao lado do arquivo `.md` e escreva `![descrição do que aparece](./print.png)`.
- Aviso em destaque:

```html
<aside class="callout callout-warning">
  <p class="callout-title">Atenção</p>
  <p>Teste apenas em sistemas seus ou com autorização.</p>
</aside>
```
