/** Loads the Apps Script files into a Node sandbox. */
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function () {
  const c = vm.createContext({ console });
  ['adapter.gs', 'Modules.gs'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), c, { filename: f }));
  return c;
};
