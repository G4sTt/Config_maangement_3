'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const inputs = {
  v1: [1, 4, 9, 16, 25, 36, 49, 64],
  v2: [0, 2, 3, 5, 7, 10, 15, 20],
  v3: [10000, 625, 0, 144, 81, 625, 256, 268402689],
};

/** Вызывает консольное приложение с тем же Node.js, что и у тестов. */
function cli(...args) {
  return execFileSync(process.execPath, ['src/cli.js', ...args], {
    encoding: 'utf8',
  });
}

for (const [name, vector] of Object.entries(inputs)) {
  test(`${name}: файл программы, исходный массив и восемь корней`, t => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uvm-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const bin = path.join(dir, 'code.bin');
    const csv = path.join(dir, 'dump.csv');
    const log = cli('asm', `examples/${name}.asm`, bin);
    assert.match(log, /102/);
    assert.equal(fs.statSync(bin).size, 102);
    cli('vm', bin, csv, '100', '115');
    const values = [...vector, ...vector.map(Math.sqrt)];
    const rows = values.map((value, i) => `${100 + i},${value}`);
    assert.equal(fs.readFileSync(csv, 'utf8'), [
      'address,value', ...rows, '',
    ].join('\n'));
  });
}
