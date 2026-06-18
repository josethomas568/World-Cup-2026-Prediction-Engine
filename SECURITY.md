# Security Policy

## Reporting a vulnerability

If you find a security issue, please open a private report or email the maintainer
rather than filing a public issue. We aim to respond within a few days.

## Notes for this project

This is a static, client-side web app (`index.html`). It has no backend and stores no data.

### API keys

- The optional AI analysis is bring-your-own-key and provider-agnostic (Gemini, OpenRouter,
  Groq, Anthropic, OpenAI). The user pastes a key at runtime; free tiers are the default.
- The key is held in browser memory only — it is **never** hardcoded, persisted, logged, or committed.
- Because the call is made directly from the browser, the key is visible to that browser/user.
  Do not enter a key on a shared/untrusted machine. For multi-user or production deployments,
  route requests through a backend proxy that holds the key server-side.
- **Never commit secrets.** `.env`, `*.key`, `*.pem`, and similar files are git-ignored.

### Other

- All dynamic HTML built from the Anthropic API response is HTML-escaped before insertion.
- The only third-party resource loaded is Google Fonts over HTTPS.
