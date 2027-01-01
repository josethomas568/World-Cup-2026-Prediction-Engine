// Runs the model code from index.html in Node, so that tests use the same code as the app.
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function loadApp() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const code = html.split('<script>')[1].split('// RESULTS TICKER')[0];
  const names = 'GROUPS,TEAMS,TEAM_GROUP,formScore,blend,poisson,scoreTable,goalRates,predict';
  return vm.runInNewContext(`${code}\n;({${names},` +
    `simulateGroups: typeof simulateGroups==='undefined'?null:simulateGroups,` +
    `rankGroup: typeof rankGroup==='undefined'?null:rankGroup})`, { Math });
};
