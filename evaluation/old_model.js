// The formula that this app used until commit 516d5c7. Kept only for the comparison
// in evaluate.js. It gives a different answer when the two teams are swapped.
// The random head-to-head number is left out: it never changed the prediction.
function predictOld(TEAMS, formScore, homeKey, awayKey, stage="Group Stage"){
  const h=TEAMS[homeKey], a=TEAMS[awayKey];
  if(!h||!a) return null;
  const eloDiff = h.fifa - a.fifa;
  const eloExpH = 1/(1+Math.pow(10,-eloDiff/400));
  const hForm = formScore(h.form);
  const aForm = formScore(a.form);
  const hStrN = h.str/100;
  const aStrN = a.str/100;
  const compH = eloExpH*0.42 + hForm*0.28 + hStrN*0.18 + (hStrN-aStrN+1)/2*0.12;
  const isKO = !stage.includes("Group");
  const rawDraw = isKO ? 0.14 : 0.28 - Math.abs(eloDiff)*0.00007;
  const draw = Math.max(0.07, Math.min(0.30, rawDraw));
  const rem = 1-draw;
  const hW = compH*rem;
  const aW = (1-compH)*rem;
  const tot = hW+draw+aW;
  const homeWin = hW/tot, drawP = draw/tot, awayWin = aW/tot;
  const hGoalRate = (h.str/100)*1.85 + hForm*0.55;
  const aGoalRate = (a.str/100)*1.85 + aForm*0.55;
  const hG = Math.round(hGoalRate*homeWin + hGoalRate*0.45*drawP);
  const aG = Math.round(aGoalRate*awayWin + aGoalRate*0.45*drawP);
  const winner = homeWin>=drawP&&homeWin>=awayWin ? homeKey : awayWin>=drawP&&awayWin>=homeWin ? awayKey : "Draw";
  return {
    homeWin:(homeWin*100).toFixed(1),
    draw:(drawP*100).toFixed(1),
    awayWin:(awayWin*100).toFixed(1),
    winner, hG, aG,
    confidence:Math.round(Math.max(homeWin,drawP,awayWin)*100),
    hForm:Math.round(hForm*100), aForm:Math.round(aForm*100),
    eloDiff,
    hFifa:h.fifa, aFifa:a.fifa
  };
}
module.exports = { predictOld };
