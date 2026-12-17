import { askOpenAI } from './openai.js';
import { pickLocalWords } from './localWords.js';

/**
 * Busca as palavras na OpenAI. Sem chave configurada, ou se a OpenAI falhar,
 * usa o banco local para o site nunca ficar sem conteúdo.
 */
export async function getWords({ apiKey = process.env.OPENAI_API_KEY, ask = askOpenAI } = {}) {
  if (!apiKey) return { words: pickLocalWords(), source: 'local' };

  try {
    return { words: await ask({ apiKey }), source: 'openai' };
  } catch (err) {
    console.error('Falha na OpenAI, usando o banco local:', err.message);
    return { words: pickLocalWords(), source: 'local' };
  }
}
