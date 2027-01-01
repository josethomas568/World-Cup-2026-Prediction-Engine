# Evaluation plan

Written on January 1, 2027, before the match results were downloaded or compared with the predictions.

## Question

Does the corrected model predict the 2026 World Cup better than no model, and better than the old formula?

## What was already known

- The tournament is finished. This is a test on past matches, not a live forecast.
- The plan was written with an AI assistant that can know some results from its training. To limit this risk, no number in the model was tuned. The weights (42% FIFA points, 28% form, 30% strength) are the weights of the old formula. The one new number is the average goals per match at the 2014, 2018 and 2022 World Cups (512 goals in 192 matches).
- The team data (FIFA points, form, strength) is the data in the first commit, June 18, 2026. It was typed by hand and is not changed for this test.
- The app already shows six results from June 11 to 13. The team data can contain information from matches before the first commit.

## Data

- Match results with the score after 90 minutes, from a public file. Knockout matches are scored on the 90-minute result.
- Checks before scoring: 104 matches (72 group, 32 knockout), 48 teams, each team name found in the app, each group the same as in the app, no missing scores. If a check fails, stop and find the cause.
- **Main set:** matches dated June 19, 2026 or later. The commit date of the team data is June 18, before these matches.
- **Second set:** all 104 matches. This set is reported but has no pass mark.

## Measures

- Main measure: ranked probability score (RPS) for win, draw, loss. Lower is better.
- Also reported: log loss, and how often the named result was correct.
- 95% intervals: 10,000 bootstrap samples of matches, seed 2026.

## Compared with

1. **No skill:** the same model with two equal teams in every match.
2. **Old formula:** commit 516d5c7, with the teams in the order of the results file.
3. **FIFA points only:** the same goal model, with only the FIFA part of the blend.

## Pass marks (main set)

| # | Mark |
|---|---|
| 1 | RPS is lower than no skill, and the 95% interval of the difference is below zero |
| 2 | RPS is lower than the old formula |
| 3 | RPS is lower than FIFA points only (the hand-typed strength and form add value) |
| 4 | The average chance given to the favourite is within 10 points of how often the favourite won |

The marks do not change after the results are seen. A failed mark is reported as failed. Each later change to the model is marked "not planned", and its score on these matches is not a fair test.

## Changes

- **January 1, 2027, after the results were seen:** a review found wrong FIFA points, coaches and players in the app data. They were corrected from public sources. The marks and the planned score are not changed: the script still uses the June 18 data, now in `evaluation/team_inputs_2026-06-18.json`. A second score with the corrected data is reported as not planned.
