# World Cup 2026 prediction engine

A web app that predicts matches and simulates the group stage of the 2026 World Cup, for all 48 teams. It is one HTML file with no dependencies.

The model compares two teams on FIFA points, recent form and a strength index, turns that into goal rates, and gets the win, draw and score chances from a Poisson goal model. The group simulator plays the full group stage 10,000 times.

**Status:** built in June 2026, at the start of the tournament, and corrected in January 2027. The FIFA points are from June 11, before the tournament. The form and the strength index were saved on June 18, in its first week. The ticker shows some real results.

**Compared with the real results:** on 76 matches from June 19, the model is clearly better than no skill (ranked probability score 0.163 against 0.234, lower is better) and better than the first version (0.184). But FIFA points alone did slightly better (0.151), so the hand-typed strength and form did not help. Three of the four pass marks are met. See the [results](evaluation/RESULTS.md) and the [plan](EVALUATION_PLAN.md), which was written before the results were used.

## Features

| Feature | Details |
|---|---|
| **48 teams** | All official teams from the December 5, 2025 FIFA draw |
| **Correct groups** | Groups A–L of the tournament (A: Mexico, South Korea, South Africa, Czechia… etc.) |
| **Match Predictor** | Win, draw and loss chances from FIFA points, form and strength |
| **Predicted scoreline** | The most likely score for the result that the app names |
| **AI analysis (optional)** | 3-paragraph report per match, with your own API key |
| **Group Simulator** | 10,000 simulations of all 12 groups: chance to win the group, finish in the top 2, and advance |
| **Tournament Favourites** | All 48 teams ranked by the strength index |
| **All Teams Browser** | Search by team, coach, or player name; filter by confederation |
| **Results ticker** | Real results: first matches, semi-finals and final |

---

## Prediction Model

**Step 1: compare the teams.** Each part compares team A with team B, so the order of the teams does not change the answer.

| Part | Weight |
|---|---|
| Expected score from FIFA points (400-point scale) | 42% |
| Strength index difference | 30% |
| Form difference (last 5 matches, recent matches count more) | 28% |

**Step 2: goal rates.** The result of step 1 is the expected score of team A (win = 1, draw = 0.5). The model finds the two goal rates that give this value, with 2.67 goals per match in total. That is the average of the 2014, 2018 and 2022 World Cups.

**Step 3: chances.** Two Poisson distributions give the chance of each score, and thus the win, draw and loss chances. In knockout matches, a draw goes to extra time (one third of the goal rates) and then to penalties (50-50).

**Group simulation.** All 12 groups are played 10,000 times, because the 8 best third-placed teams also advance. Teams level on points are separated with the FIFA 2026 rules: first the matches between them, then all group matches. Cards are not simulated; FIFA points decide the last ties.

### Limits

- The strength index and the form are typed by hand, and were not checked against match records. There is no separate Elo rating.
- The weights were chosen by hand, not fitted to data.
- There is no home advantage for Mexico, Canada and the United States.
- The total number of goals is the same in each match, so large wins are less frequent than in reality.
- A draw is almost never the most likely single result, because its chance is at most about 26%. Use the percentages, not only the named result.

### Correction, January 2027

The first version gave a different answer when the two teams were swapped, and the named winner changed in 25% of match-ups. It often showed a draw score beside a named winner, showed an invented number of head-to-head matches, and played each group only one time. These errors are corrected, and tests check them for all 2,256 ordered pairs of teams.

A review of the team data then corrected the FIFA points, 16 coaches and 44 players who were not in the final squads.

---

## Run it

Open `index.html` in any browser. There is nothing to install.

To run the tests, use `node --test` (Node 20 or later, no packages).

To serve it locally instead, run `python -m http.server 8080` in this folder and open http://localhost:8080.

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
| **Google Gemini** ★ | `gemini-3.8-flash` | Yes — generous daily free quota | https://aistudio.google.com/apikey |
| **OpenRouter** ★ | `openrouter/free` | Yes — it picks a free model for each request | https://openrouter.ai/keys |
| **Groq** ★ | `openai/gpt-oss-120b` | Yes — free developer tier | https://console.groq.com/keys |
| Anthropic Claude | `claude-sonnet-4-6` | No (paid) | https://console.anthropic.com/settings/keys |
| OpenAI | `gpt-6-luna` | No (paid) | https://platform.openai.com/api-keys |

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
- FIFA points: ranking of June 11, 2026, rounded, [as published here](https://pinpointzero.co.uk/wc-2026-rankings). The ranks agree with the [MLS list](https://www.mlssoccer.com/news/fifa-world-rankings-every-team-at-the-world-cup) of the same date
- Coaches and players: squads at the start of the tournament, from [Wikipedia](https://en.wikipedia.org/wiki/2026_FIFA_World_Cup_squads) and [Football365](https://www.football365.com/news/2026-world-cup-squads-full-48-teams-every-player). Tunisia changed its coach after its first match
- Strength index and form: typed by hand
- Results: [openfootball](https://github.com/openfootball/worldcup.json)

---

Developed by Jose Thomas using Claude.
