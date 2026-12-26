# Debata com um vegano!

Aplicação de debate de 1 minuto e 45 sobre ética animal em português do Brasil, baseada no [Guia Pelos Animais](https://pelosanimais.biblioverse.org).

## Como funciona

- **Com servidor Node (AI Studio ou hospedagem Node):** usa primeiro a camada gratuita do Gemini (`gemini-3.5-flash-lite`) via `GEMINI_API_KEY` (com suporte opcional a `GROQ_API_KEY` e `OPENROUTER_API_KEY`) e responde automaticamente pela base local em português se não houver chave ou se a cota acabar.
- **No GitHub Pages (100% gratuito e estático):** como o GitHub Pages não executa servidor Node, o app detecta automaticamente a ausência de backend e roda toda a lógica de debate, placar ao vivo e veredito direto no navegador em português simples, além de ditado e leitura em voz gratuitos do próprio navegador.

## Publicar no GitHub Pages

1. Envie o código para um repositório no GitHub (branch `main`).
2. No repositório, acesse **Settings → Pages**.
3. Em **Build and deployment → Source**, selecione **GitHub Actions**.
4. O workflow `.github/workflows/deploy-pages.yml` faz o build e publica automaticamente o site em **https://debatecomvegano.biblioverse.org** (já configurado via `public/CNAME`).

> Opcional: se no futuro você hospedar `server.js` em um serviço Node (como Render ou Railway) com sua `GEMINI_API_KEY`, basta definir a variável de repositório `VITE_API_BASE_URL` no GitHub (`Settings → Secrets and variables → Actions → Variables`) com a URL do servidor. Nunca coloque chaves de API no código do navegador.

## Rodar localmente

```bash
npm install
npm run dev
```

Copie `.env.example` para `.env` se quiser ativar a camada gratuita do Gemini no servidor local.
