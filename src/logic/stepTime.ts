/**
 * The first cooking time written in a step (English or Malay), in seconds. For "5 to 7 minutes" it gives 5,
 * so the timer ends when it is time to check the food. Null when the step has no time.
 */
export function stepSeconds(step: string): number | null {
  const n = '(\\d+ \\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?)';
  const found = step.match(new RegExp(`${n}(?:(?: to | hingga |-)\\d+(?:\\.\\d+)?)? (hour|minute|second|jam|minit|saat)s?(?:(?: and| dan)? ${n} (?:minutes?|minit))?`, 'i'));
  if (!found) return null;
  const value = (text: string) => text.split(' ').reduce((sum, p) => { const [a, b] = p.split('/').map(Number); return sum + (b ? a / b : a); }, 0);
  const size = { hour: 3600, jam: 3600, minute: 60, minit: 60, second: 1, saat: 1 }[found[2].toLowerCase() as 'hour'];
  const total = Math.round(value(found[1]) * size + (found[3] && size === 3600 ? value(found[3]) * 60 : 0));
  // Longer than 6 hours is soaking or resting overnight, not something to stand and wait for.
  return total > 0 && total <= 6 * 3600 ? total : null;
}

export function clock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const two = (n: number) => String(n).padStart(2, '0');
  return s >= 3600 ? `${Math.floor(s / 3600)}:${two(Math.floor((s % 3600) / 60))}:${two(s % 60)}` : `${two(Math.floor(s / 60))}:${two(s % 60)}`;
}
