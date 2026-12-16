// Check that public catalogue order cannot change a model's dimensions.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, '../app/src/main/assets', name), 'utf8');
const catalog = read('catalog.js');
const models = read('fleet15.js');
for (const mutate of ['', 'fleet.reverse()']) {
  const scope = vm.createContext({window: {}});
  vm.runInContext(catalog + ';' + mutate + ';\n' + models, scope);
  const profile = name => vm.runInContext('fleet15.profile(fleet.findIndex(row=>row.n===' + JSON.stringify(name) + '))', scope);
  for (const [name, length] of [['CR400AF', 208.95], ['CR400BF', 209.06], ['CRH380A', 203]]) {
    const model = profile(name);
    assert.equal(model.name, name);
    assert.equal(model.metric[0], length);
    assert.equal(model.cars, 8);
  }
  assert.equal(profile('missing'), null);
}
console.log('Public catalogue and reordered catalogue OK');
