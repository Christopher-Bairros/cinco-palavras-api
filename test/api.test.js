import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app.js';
import { parseWords } from '../src/openai.js';
import { cleanKey, getWords } from '../src/words.js';

let server;
let base;

before(async () => {
  const loadWords = () => getWords({ apiKey: '' });
  server = createApp({ loadWords, requestLimit: 3 }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test('GET /health responde ok', async () => {
  const res = await fetch(`${base}/health`);
  assert.deepEqual(await res.json(), { status: 'ok' });
});

test('GET /ask devolve cinco palavras distintas no contrato do BFF', async () => {
  const res = await fetch(`${base}/ask`);
  const words = await res.json();
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
  assert.equal(new Set(words.map((w) => w.word)).size, 5);
  for (const item of words) assert.deepEqual(Object.keys(item), ['word', 'description', 'useCase']);
});

test('GET /ask bloqueia quem passa do limite', async () => {
  await fetch(`${base}/ask`);
  await fetch(`${base}/ask`);
  const res = await fetch(`${base}/ask`);
  assert.equal(res.status, 429);
  assert.match((await res.json()).error, /Muitas requisições/);
});

test('rota desconhecida devolve 404', async () => {
  assert.equal((await fetch(`${base}/nada`)).status, 404);
});

test('usa o banco local quando a OpenAI falha', async () => {
  const ask = async () => { throw new Error('fora do ar'); };
  const { words, source } = await getWords({ apiKey: 'teste', ask });
  assert.equal(source, 'local');
  assert.equal(words.length, 5);
});

test('usa a resposta da OpenAI quando ela funciona', async () => {
  const words = [{ word: 'a', description: 'b', useCase: 'c' }];
  const result = await getWords({ apiKey: 'teste', ask: async () => words });
  assert.deepEqual(result, { words, source: 'openai' });
});

test('parseWords recusa resposta incompleta', () => {
  assert.throws(() => parseWords('{"words":[{"word":"a","description":"","useCase":"c"}]}'));
});

test('cleanKey remove espaços e aspas coladas na chave', () => {
  assert.equal(cleanKey(' "sk-abc"\n'), 'sk-abc');
  assert.equal(cleanKey(undefined), '');
});
