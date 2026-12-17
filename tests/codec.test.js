'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { parse } = require('../src/parser');
const { encode, formatBytes, decode } = require('../src/codec');

const items = parse(fs.readFileSync('examples/spec.asm', 'utf8'));
const expected = [
  '0x0A, 0x49, 0x00, 0x00, 0x20, 0x05',
  '0x9F, 0x26, 0x96, 0x07',
  '0xF9, 0x31, 0x48, 0x40, 0x33, 0x00',
  '0xB4, 0x1C, 0x2E, 0x85, 0x2D, 0x00',
];

test('Сверка с эталонными байтами из задания', () => {
  const blocks = items.map(encode);
  assert.deepEqual(blocks.map(formatBytes), expected);
  assert.equal(Buffer.concat(blocks).length, 22);
});

test('Старшие биты максимальной константы и адреса сохранены', () => {
  const [load] = parse('M[4095] = 268435455');
  assert.equal(encode(load).toString('hex'), 'eaffffffff1f');
});

test('Декодирование исходных четырёх команд в потоке', () => {
  const code = Buffer.concat(items.map(encode));
  let pc = 0;
  for (const original of items) {
    const { item, size } = decode(code, pc);
    assert.deepEqual(item, original);
    pc += size;
  }
  assert.equal(pc, code.length);
});

test('Отказ при повреждённом машинном коде', () => {
  assert.throws(() => decode(Buffer.of(0), 0), /Неизвестный/);
  assert.throws(() => decode(Buffer.of(10), 0), /Неполная/);
  assert.throws(() => decode(Buffer.of(31, 0, 0, 255), 0), /заполнения/);
});
