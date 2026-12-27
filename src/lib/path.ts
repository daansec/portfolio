export interface Crumb {
  label: string;
  href: string;
}

/** "/writeups/exemplo/" vira [{ writeups }, { exemplo }], cada um com seu link. */
export function toCrumbs(pathname: string): Crumb[] {
  const segments = pathname.split('/').filter(Boolean);
  return segments.map((segment, index) => ({
    label: segment,
    href: `/${segments.slice(0, index + 1).join('/')}/`,
  }));
}

/** Um item de menu fica ativo na própria página e nas páginas filhas. */
export function isActive(pathname: string, href: string): boolean {
  return toCrumbs(pathname)[0]?.label === toCrumbs(href)[0]?.label;
}
