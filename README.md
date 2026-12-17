# Cinco palavras: API

BFF em Node.js que entrega cinco palavras em inglês, com significado em português e exemplo de uso. Baseado no [fiap-bff](https://github.com/jaisonschmidt/fiap-bff), criado na disciplina Front-end Engineering da FIAP.

- **API publicada:** https://cinco-palavras-api.vercel.app/ask
- **Site:** https://cinco-palavras.vercel.app
- **Repositório do site:** https://github.com/Christopher-Bairros/cinco-palavras

## Integrantes

- Christopher Silva, RM 372721
- Dankann Weissmuller, RM 373187
- Guilherme Bigois, RM 375698
- Kayla Viana, RM 374422

## Rotas

| Rota | Resposta |
| --- | --- |
| `GET /ask` | Array com cinco palavras |
| `GET /health` | `{ "status": "ok" }` |

```json
[
  {
    "word": "achieve",
    "description": "Conquistar, alcançar um objetivo com esforço.",
    "useCase": "She worked hard to achieve her goals."
  }
]
```

O cabeçalho `X-Words-Source` informa a origem: `openai` ou `local`.

## De onde vêm as palavras

Com `OPENAI_API_KEY` configurada, a API pede as palavras à OpenAI. Sem a chave, ou se a OpenAI falhar, sorteia cinco palavras de um banco local com 50 itens. Assim o site continua funcionando sem custo e sem crédito na OpenAI.

## O que mudou em relação ao BFF da aula

- Banco local como alternativa à OpenAI.
- Resposta da OpenAI com formato JSON garantido por schema e validada antes do envio.
- `trust proxy` definido antes do rate limit, para contar cada visitante pelo próprio IP no Render.
- `/health` fora do rate limit.
- Testes automatizados.
- Sem New Relic.

## Como executar

Você precisa do Node.js 22.9 ou mais recente.

```bash
npm install
npm start
```

A API sobe em `http://localhost:3000`. Para configurar, copie `.env.example` para `.env`:

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `OPENAI_API_KEY` | vazio | Chave da OpenAI, opcional |
| `OPENAI_MODEL` | `gpt-4o-mini` | Modelo usado |
| `CORS_ORIGIN` | `*` | URL do site autorizado a consumir a API |
| `PORT` | `3000` | Porta do servidor |

Cada IP pode fazer 60 requisições a cada 15 minutos. Para rodar os testes, use `npm test`.

## Como fazer o deploy na Vercel

1. Em [vercel.com/new](https://vercel.com/new), importe este repositório. A Vercel reconhece o Express pela exportação padrão de `src/app.js`.
2. Em **Environment Variables**, preencha `OPENAI_API_KEY` se quiser usar a OpenAI.
3. Clique em **Deploy** e abra `/ask` na URL gerada para conferir.

## Como fazer o deploy no Render

1. No [Render](https://dashboard.render.com), escolha **New** e depois **Blueprint**.
2. Selecione este repositório. O arquivo `render.yaml` já traz a configuração.
3. Preencha `OPENAI_API_KEY` ou deixe em branco para usar o banco local.
4. Depois da publicação, abra `/ask` na URL gerada para conferir.

No plano gratuito, o serviço hiberna quando fica sem uso, e a primeira chamada pode levar cerca de um minuto.

Nunca envie o arquivo `.env` para o GitHub. Ele já está no `.gitignore`.
