/** Data no formato AAAA-MM-DD, sem depender do fuso de quem gera o site. */
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
