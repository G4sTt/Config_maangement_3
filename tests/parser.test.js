'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { parse, formatFields } = require('../src/parser');

test('Поля всех команд варианта 13', () => {
  const source = fs.readFileSync('examples/spec.asm', 'utf8');
  assert.deepEqual(parse(source).map(formatFields), [
    '(A=10, B=584, C=656)',
    '(A=31, B=308, C=971)',
    '(A=25, B=399, C=36, D=410)',
    '(A=20, B=229, C=663, D=364)',
  ]);
});

test('Пробелы, комментарии и границы полей', () => {
  const source = '# тест\r\n M [4095] = 268435455 # максимум\n';
  assert.deepEqual(parse(source), [{ A: 10, B: 268435455, C: 4095 }]);
});

test('Диагностика ошибок с номером строки', () => {
  for (const line of ['M[4096]=0', 'M[0]=268435456', 'M[0]=1 2',
    'M[3]=-1', 'M[M[1]+4096]=M[2]', 'M[0]=M[2]']) {
    assert.throws(() => parse('\n' + line), /Строка 2/);
  }
});
