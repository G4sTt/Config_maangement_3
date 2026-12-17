'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { parse } = require('../src/parser');
const { encode } = require('../src/codec');
const { run, dump } = require('../src/vm');

/** Пропускает текст через все стадии трансляции и исполнения. */
function evaluate(source) {
  return run(Buffer.concat(parse(source).map(encode)));
}

test('Программа копирования сохраняет исходный массив', () => {
  const memory = evaluate(fs.readFileSync('examples/copy.asm', 'utf8'));
  const values = [7, 0, 23, 81];
  assert.deepEqual(Array.from(memory.slice(100, 104)), values);
  assert.deepEqual(Array.from(memory.slice(104, 108)), values);
});

test('Дамп включает обе границы и допускает одну ячейку', () => {
  const memory = evaluate('M[4095] = 42');
  assert.equal(dump(memory, 4094, 4095), 'address,value\n4094,0\n4095,42\n');
  assert.equal(dump(memory, 0, 0), 'address,value\n0,0\n');
  assert.throws(() => dump(memory, 5, 4), /диапазона/);
  assert.throws(() => dump(memory, 0, 4096), /адрес/);
});

test('Косвенный адрес и сумма базы со смещением проверяются', () => {
  assert.throws(() => evaluate('M[0]=4096\nM[1]=M[M[0]]'), /адрес/);
  assert.throws(() => evaluate('M[0]=4095\nM[M[0]+1]=M[2]'), /адрес/);
});
