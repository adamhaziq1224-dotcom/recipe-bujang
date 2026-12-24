import type { Language } from '../utils/translations';

/** Changes the amount at the start of an ingredient line, for example "1 1/2 cups rice" for twice the servings is "3 cups rice". */

const AMOUNT = /^(\d+ \d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)(?= )/;
const METRIC = /^(kg|g|ml|litres?|liter|l|cm)$/i;
const NEVER_PLURAL = new Set(['tbsp', 'tsp', 'g', 'kg', 'ml', 'cm']);
const FRACTIONS: [number, string][] = [[0, ''], [0.25, '1/4'], [1 / 3, '1/3'], [0.5, '1/2'], [2 / 3, '2/3'], [0.75, '3/4'], [1, '']];

export function parseAmount(text: string): number {
  return text.split(' ').reduce((sum, part) => {
    const [top, bottom] = part.split('/').map(Number);
    return sum + (bottom ? top / bottom : top);
  }, 0);
}

const trimZeros = (n: number, digits: number) => String(Number(n.toFixed(digits)));

function formatMetric(n: number, unit: string): string {
  if (/^(kg|l|litres?|liter)$/i.test(unit)) return trimZeros(n, 2);
  if (/^cm$/i.test(unit)) return trimZeros(Math.max(0.5, Math.round(n * 2) / 2), 1);
  return n >= 100 ? String(Math.round(n / 5) * 5) : n >= 10 ? String(Math.round(n)) : trimZeros(n, 1);
}

/** Kitchen fractions: 1/4, 1/3, 1/2, 2/3 and 3/4. */
function formatCount(n: number): string {
  if (n < 0.19) return '1/8';
  let whole = Math.floor(n);
  const rest = n - whole;
  const best = FRACTIONS.reduce((a, b) => (Math.abs(b[0] - rest) < Math.abs(a[0] - rest) ? b : a));
  if (best[0] === 1) whole++;
  return [whole || '', best[1]].filter(Boolean).join(' ') || '1/4';
}

function singular(word: string): string {
  if (/^chillies$/i.test(word)) return 'chilli';
  if (/^leaves$/i.test(word)) return 'leaf';
  if (/^loaves$/i.test(word)) return 'loaf';
  if (/ies$/i.test(word)) return word.replace(/ies$/i, 'y');
  if (/(ch|sh|ss|x|to|go)es$/i.test(word)) return word.slice(0, -2);
  return /[^su]s$/i.test(word) ? word.slice(0, -1) : word;
}
function plural(word: string): string {
  if (/(s|fish|dough|bread|chives|lamb|beef|spinach)$/i.test(word)) return word;
  if (/^chilli$/i.test(word)) return 'chillies';
  if (/^loaf$/i.test(word)) return 'loaves';
  if (/leaf$/i.test(word)) return word.replace(/leaf$/i, 'leaves');
  if (/[^aeiou]y$/i.test(word)) return word.replace(/y$/i, 'ies');
  return /(ch|sh|x|to|go)$/i.test(word) ? `${word}es` : `${word}s`;
}

const MEASURES = /^(cups?|cloves?|litres?|handfuls?|sprigs?|slices?|pieces?|sheets?|pinch(es)?|cans?|bunch(es)?|sticks?|stalks?)$/i;

/** English only: "1 egg" for twice the servings is "2 eggs". Malay does not change. */
function matchNumber(rest: string, amount: number): string {
  const many = amount > 1;
  const change = many ? plural : singular;
  const first = rest.split(/[ ,]/)[0];
  if (NEVER_PLURAL.has(first.toLowerCase())) return rest;
  if (MEASURES.test(first)) return change(first) + rest.slice(first.length);
  const head = rest.match(/^[^,(]*?(?=,| \(| for | in | or | with | and | of |$)/)?.[0] ?? '';
  if (!head) return rest;
  const last = head.split(' ').pop()!;
  return head.slice(0, head.length - last.length) + change(last) + rest.slice(head.length);
}

export function scaleIngredient(line: string, factor: number, lang: Language): string {
  const found = line.match(AMOUNT);
  if (factor === 1 || !found) return line;
  const before = parseAmount(found[1]);
  const after = before * factor;
  let rest = line.slice(found[1].length + 1);
  const unit = rest.split(/[ ,]/)[0];
  if (METRIC.test(unit)) {
    if (lang === 'en') rest = rest.replace(/^litres?/, after > 1 ? 'litres' : 'litre');
    return `${formatMetric(after, unit)} ${rest}`;
  }

  // "1 chicken, 1.5 kg" also gives a total weight, but "500 g each" stays the same.
  if (!/ (each|setiap satu)$/.test(rest)) {
    rest = rest.replace(/(, (?:about |kira-kira )?)(\d+(?:\.\d+)?) (kg|g)$/, (_, start, n, u) => `${start}${formatMetric(Number(n) * factor, u)} ${u}`);
  }
  if (lang === 'en' && before > 1 !== after > 1) rest = matchNumber(rest, after);
  return `${formatCount(after)} ${rest}`;
}
