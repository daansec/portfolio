/** Marca no índice a última seção cujo título já passou pelo topo da tela. */
const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-toc] a')];
const headings = [...document.querySelectorAll<HTMLElement>('.prose :is(h2, h3)[id]')];

function update(): void {
  const passed = headings.filter((h) => h.getBoundingClientRect().top <= 120);
  const current = passed.at(-1)?.id;
  for (const link of links) {
    if (current !== undefined && decodeURIComponent(link.hash) === `#${current}`) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

const observer = new IntersectionObserver(update, {
  rootMargin: '-120px 0px 0px 0px',
  threshold: [0, 1],
});
for (const heading of headings) observer.observe(heading);
update();
