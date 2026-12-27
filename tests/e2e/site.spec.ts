import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = [
  '/',
  '/about/',
  '/projects/',
  '/labs/',
  '/writeups/',
  '/contact/',
  '/tags/',
  '/tags/linux/',
  '/projects/projeto-destaque/',
  '/labs/lab-teste/',
  '/writeups/writeup-teste/',
  '/404.html',
  '/styleguide/',
  '/styleguide/article/',
];

for (const path of pages) {
  test(`${path}: acessível, sem rolagem lateral e sem bloqueio da CSP`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));

    const response = await page.goto(path);
    expect(response?.headers()['content-security-policy']).toContain(
      "default-src 'none'",
    );
    await expect(page.locator('h1')).toHaveCount(1);

    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations).toEqual([]);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('links internos existem', async ({ page, request }) => {
  const links = new Set<string>();
  for (const path of pages) {
    await page.goto(path);
    for (const link of await page.locator('a[href^="/"]').all()) {
      links.add((await link.getAttribute('href')) ?? '');
    }
  }
  for (const link of links) {
    expect((await request.get(link)).status(), link).toBe(200);
  }
});

test('endereço inexistente mostra a página 404', async ({ page }) => {
  const response = await page.goto('/nao-existe/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Página não encontrada');
});

test('atalho para o conteúdo é o primeiro foco', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Pular para o conteúdo' });
  await expect(skip).toBeFocused();
  await skip.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('menu mobile abre, fecha com Esc e devolve o foco', async ({ page }) => {
  await page.goto('/labs/');
  const open = page.getByRole('button', { name: 'menu' });
  test.skip(!(await open.isVisible()), 'menu completo nesta largura');

  await open.press('Enter');
  const menu = page.locator('#menu-mobile');
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('link', { name: 'labs' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  const { violations } = await new AxeBuilder({ page }).include('#menu-mobile').analyze();
  expect(violations).toEqual([]);

  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(open).toBeFocused();
});

test('copiar código', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/styleguide/article/');
  await page.getByRole('button', { name: 'copiar' }).first().click();
  await expect(page.getByRole('status').first()).toHaveText('copiado');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('curl -sI');
});

test('índice marca a seção atual', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1024, 'índice recolhido nesta largura');
  await page.goto('/styleguide/article/');
  await page
    .locator('#verificação, #verificacao')
    .first()
    .evaluate((el) => {
      el.scrollIntoView();
    });
  await expect(page.locator('aside [aria-current="location"]')).toHaveText(/Verificação/);
});

test('rascunhos não aparecem em lugar nenhum', async ({ page, request }) => {
  for (const path of ['/', '/projects/', '/tags/', '/rss.xml', '/sitemap-0.xml']) {
    const body = await (await request.get(path)).text();
    expect(body, path).not.toMatch(/nunca deve aparecer|projeto-rascunho|segredo/);
  }
  expect((await page.goto('/projects/projeto-rascunho/'))?.status()).toBe(404);
  expect((await page.goto('/tags/segredo/'))?.status()).toBe(404);
});

test('conteúdo publicado chega à Home, às tags e ao RSS', async ({ page, request }) => {
  await page.goto('/');
  await expect(
    page.getByRole('link', { name: 'Projeto fictício em destaque' }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Writeup fictício' })).toBeVisible();
  await page.goto('/tags/linux/');
  await expect(page.locator('main li h3')).toHaveText([
    'Writeup fictício',
    'Lab fictício',
    'Projeto fictício em destaque',
  ]);
  const feed = await (await request.get('/rss.xml')).text();
  expect(feed.match(/<item>/g)).toHaveLength(3);
  expect(feed).toContain('https://danielcastrosec.com.br/labs/lab-teste/');
});
