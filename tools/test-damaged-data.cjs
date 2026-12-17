// Run the unchanged pinned GTFS test twice, without writing to the checkout.
'use strict';
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const source = path.join(__dirname, '../app/src/main/assets');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tiecheng-gtfs-'));
const test = path.join(root, 'tools/national10/test.cjs');
const assets = path.join(root, 'app/src/main/assets');
const run = () => {
  const result = spawnSync(process.execPath, [test], {cwd: root, encoding: 'utf8'});
  if (result.error) throw result.error;
  assert.equal(result.signal, null);
  return result;
};

try {
  fs.mkdirSync(path.dirname(test), {recursive: true});
  fs.mkdirSync(assets, {recursive: true});
  fs.copyFileSync(path.join(__dirname, 'national10/test.cjs'), test);
  for (const name of ['gtfs10.js', 'national10.js']) {
    fs.copyFileSync(path.join(source, name), path.join(assets, name));
  }
  const clean = run();
  assert.equal(clean.status, 0, clean.stderr);
  const count = Number(/(\d+) trips/.exec(clean.stdout)?.[1]);
  assert.ok(count > 1, 'Missing control count');

  // Leave a valid data structure with exactly one scheduled train missing.
  fs.appendFileSync(path.join(assets, 'gtfs10.js'),
    '\nwindow.GTFS10.trips = window.GTFS10.trips.filter(row => row[0] !== "G1");\n');
  const damaged = run();
  assert.equal(damaged.status, 1, 'Missing G1 must fail the existing test');
  assert.match(damaged.stderr, /ERR_ASSERTION/);
  assert.ok(damaged.stderr.includes(`actual: ${count - 1},`) &&
    damaged.stderr.includes(`expected: ${count},`), damaged.stderr);
  console.log(`GTFS isolation OK: control exit 0, missing G1 exit 1 (${count - 1} vs ${count} trips)`);
} finally {
  fs.rmSync(root, {recursive: true, force: true});
}
