/** Acrescenta o botão "copiar" aos blocos de código. Sem JS, o código segue legível. */
for (const pre of document.querySelectorAll<HTMLPreElement>('.prose pre')) {
  const code = pre.textContent;
  pre.tabIndex = 0;
  pre.setAttribute('role', 'region');
  pre.setAttribute('aria-label', 'Bloco de código');

  const wrapper = document.createElement('div');
  wrapper.className = 'code-block';
  pre.replaceWith(wrapper);

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'code-copy';
  button.textContent = 'copiar';

  const status = document.createElement('span');
  status.className = 'sr-only';
  status.setAttribute('role', 'status');

  button.addEventListener('click', async () => {
    let message = 'copiado';
    try {
      await navigator.clipboard.writeText(code.trimEnd());
    } catch {
      message = 'não foi possível copiar';
    }
    button.textContent = message;
    status.textContent = message;
    setTimeout(() => {
      button.textContent = 'copiar';
      status.textContent = '';
    }, 2000);
  });

  wrapper.append(button, pre, status);
}
