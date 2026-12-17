'use strict';

const { LOAD, READ, WRITE, SQRT, instruction } = require('./isa');

const forms = [
  [/^M\[(\d+)\]=(\d+)$/, (c, b) => instruction(LOAD, [b, c])],
  [/^M\[(\d+)\]=M\[M\[(\d+)\]\]$/, (c, b) => instruction(READ, [b, c])],
  [
    /^M\[M\[(\d+)\]\+(\d+)\]=M\[(\d+)\]$/,
    (b, c, d) => instruction(WRITE, [b, c, d]),
  ],
  [
    /^M\[M\[(\d+)\]\+(\d+)\]=sqrt\(M\[(\d+)\]\)$/,
    (d, c, b) => instruction(SQRT, [b, c, d]),
  ],
];

/** Разбирает одну строку и сохраняет границы чисел при удалении пробелов. */
function parseLine(text) {
  const line = text.split('#')[0].trim();
  if (!line) return null;
  const compact = line.replace(/\s+/g, '');
  if (!/\d\s+\d|[a-z]\s+[a-z]/.test(line)) {
    for (const [pattern, build] of forms) {
      const match = pattern.exec(compact);
      if (match) return build(...match.slice(1).map(Number));
    }
  }
  throw new Error('недопустимая команда: ' + line);
}

/** Возвращает список команд или указывает номер ошибочной строки. */
function parse(source) {
  const program = [];
  source.split(/\r?\n/).forEach((line, index) => {
    try {
      const item = parseLine(line);
      if (item) program.push(item);
    } catch (error) {
      throw new Error(`Строка ${index + 1}: ${error.message}`);
    }
  });
  return program;
}

/** Печатает одну команду в формате теста из спецификации. */
function formatFields(item) {
  const pairs = Object.entries(item).map(([k, v]) => `${k}=${v}`);
  return '(' + pairs.join(', ') + ')';
}

module.exports = { parse, formatFields };
