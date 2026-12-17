import { createApp } from './createApp.js';

const port = process.env.PORT || 3000;

createApp().listen(port, () => {
  console.log(`API de palavras rodando na porta ${port}`);
});
