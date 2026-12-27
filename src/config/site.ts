export const site = {
  name: 'Daniel Castro',
  role: 'Entusiasta de cibersegurança e IA',
  url: 'https://danielcastrosec.com.br',
  lang: 'pt-BR',
  description:
    'Daniel Castro, entusiasta de cibersegurança e IA. Projetos, labs e writeups sobre como sistemas funcionam, falham e podem ser protegidos.',
  /** false pede aos buscadores que não listem o site. */
  indexable: true,
} as const;

export const profiles = [
  {
    name: 'GitHub',
    handle: 'daansec',
    href: 'https://github.com/daansec',
  },
  {
    name: 'Instagram',
    handle: '@daansec',
    href: 'https://www.instagram.com/daansec/',
  },
] as const;
