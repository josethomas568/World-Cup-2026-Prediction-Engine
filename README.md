# ⚽ World Cup 2026 — AI Prediction Engine

A standalone, zero-dependency web app. Open `index.html` in any browser — no server, no install required.

---

## How to Run

### Option 1 — Just open the file (simplest)
Double-click `index.html`. Works in Chrome, Firefox, Safari, Edge.

> ℹ️ **AI Analysis is optional.** The app works fully without it using a built-in
> statistical model. To enable a written expert report, pick a provider and paste your own
> API key on the Match Predictor tab — **free tiers are supported and selected by default**
> (see the AI section and security note below).

---

### Option 2 — Python (recommended, already installed on most machines)
```bash
cd wc2026
python -m http.server 8080
```
Then open: **http://localhost:8080**

---

### Option 3 — Node.js
```bash
cd wc2026
npx serve .
```
Then open the URL it gives you (usually **http://localhost:3000**).

---

### Option 4 — VS Code Live Server
Install the **Live Server** extension, right-click `index.html` → **Open with Live Server**.

---

## Features

| Feature | Details |
|---|---|
| **48 teams** | All official teams from the December 5, 2025 FIFA draw |
| **Correct groups** | Groups A–L exactly as drawn (A: Mexico, South Korea, South Africa, Czechia… etc.) |
| **Match Predictor** | Composite Elo + form + FIFA rankings + H2H model |
| **Predicted scoreline** | Poisson-inspired goal estimate |
| **Claude AI Analysis** | 3-paragraph tactical expert report per match |
| **Group Simulator** | Monte Carlo group stage simulation with live standings |
| **Tournament Favourites** | All 48 teams ranked by composite strength |
| **All Teams Browser** | Search by team, coach, or player name; filter by confederation |
| **Live ticker** | Real results from Group A & B (June 11–12) |

---

## Prediction Model

The engine uses a **composite Elo model**:

```
P(homeWin) = weighted combination of:
  - Elo expected score (FIFA points, 400-point scale)   → 42%
  - Weighted form score (last 5 matches, recent = more) → 28%
  - Normalized strength index                           → 18%
  - Strength differential                               → 12%

Draw probability calibrated by:
  - Stage (knockout = fewer draws, min 7%)
  - Elo gap (bigger gap → less likely draw)

Scoreline: Poisson-inspired goal rate from strength + form
```

---

## AI Analysis (Optional · bring your own key)

The AI expert analysis is **provider-agnostic**. On the Match Predictor tab you choose a
provider, optionally tweak the model id, and paste **your own** API key. The request goes
**directly from your browser** to that provider over HTTPS.

- **No key entered** → the app uses its built-in statistical analysis (the default).
- **Key entered** → the chosen model generates a 3-paragraph scouting report.

### Supported providers (free tiers first)

| Provider | Default model | Free tier? | Get a key |
|---|---|---|---|
| **Google Gemini** ★ | `gemini-2.5-flash` | Yes — generous daily free quota | https://aistudio.google.com/apikey |
| **OpenRouter** ★ | `deepseek/deepseek-chat-v3.1:free` | Yes — any model with a `:free` suffix | https://openrouter.ai/keys |
| **Groq** ★ | `llama-3.3-70b-versatile` | Yes — free developer tier | https://console.groq.com/keys |
| Anthropic Claude | `claude-sonnet-4-6` | No (paid) | https://console.anthropic.com/settings/keys |
| OpenAI | `gpt-4o-mini` | No (paid) | https://platform.openai.com/api-keys |

★ = free tier. Gemini and OpenRouter are the most reliable for direct in-browser use.
Free models have low rate limits (typically a few requests/minute) — fine for this app.
You can edit the **Model** field to use any model the provider offers (e.g. a newer Gemini,
or a different OpenRouter `:free` model).

> **CORS note:** some paid providers (notably OpenAI) may block direct browser requests.
> If a call fails with a network/CORS error, use a free provider, or route requests through
> a small backend proxy that holds the key server-side.

### Security note on the API key

- The key is **never hardcoded, stored, logged, or committed**. It lives only in the page's
  memory for your current session and is cleared when you close the tab.
- It is sent **only** to the provider you selected, over HTTPS, using that provider's
  standard auth header (`x-goog-api-key`, `Authorization: Bearer …`, or `x-api-key`).
- Calling any of these APIs from a browser means the key is visible to that browser/user.
  **Do not enter a key on a shared or untrusted machine**, and never paste your key into the
  source code or commit it to git. For production use, proxy requests through a small backend
  that holds the key server-side.

---

## Data Sources
- Official FIFA WC 2026 group draw (December 5, 2025, Washington D.C.)
- FIFA rankings (April 2026 official update)
- Team strength compiled from FIFA rankings, recent competitive results, and WC qualification form
- Live ticker: actual Group A & B results (June 11–12, 2026)

---

Built by Claude (Anthropic) · June 2026
