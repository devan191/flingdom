import { drawFont } from '../art/font';

let widths: Map<string, number> | null = null;
/** Width of a line in the pixel font, before scaling. */
export function measure(s: string): number {
  widths ??= new Map(drawFont().chars.map((c) => [String.fromCharCode(c.code), c.advance]));
  let w = 1;
  for (const ch of s) w += widths.get(ch) ?? 6;
  return w;
}
/** Breaks text into lines no wider than max pixels at the given scale. */
export function wrap(s: string, max: number, scale = 2): string {
  return s.split('\n').map((para) => {
    const lines: string[] = [];
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(next) * scale > max) { lines.push(line); line = word; } else line = next;
    }
    lines.push(line);
    return lines.join('\n');
  }).join('\n');
}
/** 'OLD GRUDGE' to 'Old Grudge': names on signs are in capitals, names in sentences are not. */
export const proper = (s: string): string => s.toLowerCase().replace(/(^|[\s-])(\w)/g, (_, gap: string, c: string) => gap + c.toUpperCase());
