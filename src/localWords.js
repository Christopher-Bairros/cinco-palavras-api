import { readFileSync } from 'node:fs';

export const localWords = JSON.parse(readFileSync(new URL('./localWords.json', import.meta.url), 'utf8'));

export function pickLocalWords(count = 5) {
  const pool = [...localWords];
  // Fisher-Yates parcial: sorteia sem repetir.
  for (let i = 0; i < count; i += 1) {
    const j = i + Math.floor(Math.random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}
