'use strict';

const LOAD = 10;
const READ = 31;
const WRITE = 25;
const SQRT = 20;
const ADDRESS_BITS = 12;
const MEMORY_SIZE = 2 ** ADDRESS_BITS;
const LAYOUT = {
  [LOAD]: [5, 28, 12],
  [READ]: [5, 12, 12],
  [WRITE]: [5, 12, 12, 12],
  [SQRT]: [5, 12, 12, 12],
};

/** Проверяет диапазоны и создаёт поля в порядке A, B, C, D. */
function instruction(opcode, operands) {
  const values = [opcode, ...operands];
  const fields = {};
  LAYOUT[opcode].forEach((bits, index) => {
    const key = 'ABCD'[index];
    const value = values[index];
    const limit = 2 ** bits;
    if (!Number.isInteger(value) || value < 0 || value >= limit) {
      throw new Error(`поле ${key} вне диапазона 0..${limit - 1}`);
    }
    fields[key] = value;
  });
  return fields;
}

module.exports = { LOAD, READ, WRITE, SQRT, LAYOUT, MEMORY_SIZE, instruction };
