# Results: predictions compared with the 2026 World Cup

Scored on January 1, 2027. The plan and the pass marks are in [EVALUATION_PLAN.md](../EVALUATION_PLAN.md). They were committed before the results were downloaded.

**The corrected model is clearly better than no skill and better than the old formula. But FIFA points alone did slightly better, so the hand-typed strength and form did not help. Three of four marks pass.**

## Main set: 76 matches from June 19, 2026

Ranked probability score (RPS) and log loss: lower is better.

| Method | RPS | Log loss | Named result correct |
|---|---|---|---|
| FIFA points only | 0.151 | 0.837 | 63.2% |
| **Corrected model** | **0.163** | **0.878** | **61.8%** |
| Old formula | 0.184 | 0.954 | 60.5% |
| No skill (two equal teams) | 0.234 | 1.082 | - |

| # | Mark | Result |
|---|---|---|
| 1 | Better than no skill, 95% interval below zero | **Pass.** Difference -0.071 (-0.098 to -0.044) |
| 2 | Better than the old formula | **Pass.** Difference -0.021 (-0.038 to -0.006) |
| 3 | Better than FIFA points only | **Fail.** Difference +0.012 (-0.003 to +0.027) |
| 4 | Favourite's chance within 10 points of reality | **Pass.** Predicted 54.4%, real 61.8% |

On all 104 matches, the order of the four methods is the same: 0.153, 0.162, 0.177 and 0.231.

## What this means

- The correction helped: the model is now better than the first version on the same team data.
- The hand-typed strength and form made the forecast slightly worse. The interval of this difference includes zero, so 76 matches do not prove it.
- The model is too careful. Favourites won more often than it said.
- The app still uses the blend of the three parts. To change the weights now, and then report a score on these same matches, would not be a fair test.

## Not planned: score with the corrected team data

After this test, a review found that the FIFA points in the app were not the official ones. In 38 of 48 teams, the error was 20 points or more (Paraguay: 165). The app now uses the official ranking of June 11, 2026. The same model with the corrected points gives almost the same result on the main set: RPS 0.164 (before: 0.163), and FIFA points only 0.151 (before: 0.151). Mark 3 would still fail. This was done after the results were seen, so it is not a planned test.

## What this does not prove

- This is one tournament, tested after it finished. It is not a live forecast. See "What was already known" in the plan.
- There is no comparison with betting odds, which are a much harder benchmark.

## Data and checks

- Source: [openfootball/worldcup.json](https://github.com/openfootball/worldcup.json), file `2026/worldcup.json`, repository commit `80111f3`, 42,736 bytes, SHA-256 `0ae2c18109b5aa86bc11928b43586ca430c234804d5bbf808d2c3bf2051ecfca`. The file is not copied here.
- All data checks in the plan passed. Knockout matches use the score after 90 minutes.
- Separate Python code gave the same RPS for the model, FIFA points only and no skill.
- Full numbers: [results.json](results.json). To make them again: `node evaluation/evaluate.js worldcup.json`. The planned score uses the team data of June 18, 2026, in `team_inputs_2026-06-18.json`.
