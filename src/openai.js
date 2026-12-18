const URL = 'https://api.openai.com/v1/chat/completions';
const WORD_COUNT = 5;

// Um tema sorteado por chamada evita que o modelo repita sempre as mesmas palavras.
const THEMES = [
  'trabalho', 'viagem', 'emoções', 'natureza', 'tecnologia', 'comida',
  'casa', 'cidade', 'estudos', 'saúde', 'relacionamentos', 'tempo e rotina',
];

const schema = {
  name: 'words',
  strict: true,
  schema: {
    type: 'object',
    additionalProperties: false,
    required: ['words'],
    properties: {
      words: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['word', 'description', 'useCase'],
          properties: {
            word: { type: 'string', description: 'Palavra em inglês, em minúsculas' },
            description: { type: 'string', description: 'Significado, em português' },
            useCase: { type: 'string', description: 'Frase de exemplo em inglês que contém a palavra' },
          },
        },
      },
    },
  },
};

export function parseWords(content) {
  const isText = (value) => typeof value === 'string' && value.trim() !== '';
  const words = JSON.parse(content).words.filter(
    (item) => isText(item.word) && isText(item.description) && isText(item.useCase),
  );
  if (words.length < WORD_COUNT) throw new Error('A OpenAI devolveu menos palavras que o esperado');
  return words.slice(0, WORD_COUNT);
}

export async function askOpenAI({ apiKey, fetchFn = fetch }) {
  const theme = THEMES[Math.floor(Math.random() * THEMES.length)];

  const response = await fetchFn(URL, {
    method: 'POST',
    signal: AbortSignal.timeout(15_000),
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      response_format: { type: 'json_schema', json_schema: schema },
      messages: [
        { role: 'system', content: 'Você é professor de inglês para brasileiros de nível intermediário.' },
        {
          role: 'user',
          content: `Escolha ${WORD_COUNT} palavras distintas em inglês sobre o tema "${theme}". Explique cada uma em português, em uma frase curta, e dê um exemplo de uso em inglês.`,
        },
      ],
    }),
  });

  if (!response.ok) {
    // A mensagem da OpenAI explica o motivo (chave inválida, sem crédito, sem permissão).
    const detail = await response.json().catch(() => null);
    const reason = detail?.error?.code || detail?.error?.type || 'sem detalhe';
    throw new Error(`OpenAI respondeu ${response.status} (${reason}): ${detail?.error?.message ?? ''}`);
  }
  const data = await response.json();
  return parseWords(data.choices[0].message.content);
}
