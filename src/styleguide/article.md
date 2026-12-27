Este texto só demonstra o modelo de artigo. Ele não descreve um trabalho real e sai do projeto antes da publicação.

## Contexto

Um parágrafo comum traz `código no meio do texto`, **destaque** e [links sublinhados](/styleguide/). As linhas são curtas para facilitar a leitura.

<aside class="callout callout-warning">
<p class="callout-title">Atenção</p>
<p>Teste apenas em sistemas seus ou com autorização por escrito.</p>
</aside>

## Verificação

Blocos longos rolam para o lado e podem ser copiados.

```bash
# Confere os cabeçalhos de segurança de um site
curl -sI https://danielcastrosec.com.br | grep -iE "content-security-policy|strict-transport-security|x-content-type-options"
```

### Leitura do resultado

```ts
const required = ['content-security-policy', 'x-content-type-options'];
const missing = required.filter((name) => !headers.has(name));
if (missing.length > 0) throw new Error(`Faltam: ${missing.join(', ')}`);
```

| Cabeçalho               | O que evita                             |
| ----------------------- | --------------------------------------- |
| Content-Security-Policy | Execução de scripts não autorizados     |
| X-Content-Type-Options  | Interpretação errada do tipo do arquivo |

## Mitigação

1. Definir a política mais restrita possível.
2. Testar antes de publicar.
3. Revisar sempre que entrar algo novo.

> Citações usam uma borda lateral e texto secundário.
