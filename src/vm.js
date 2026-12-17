'use strict';

const { LOAD, READ, WRITE, SQRT, MEMORY_SIZE } = require('./isa');
const { decode } = require('./codec');

/** Проверяет фактический адрес до обращения к памяти. */
function address(index) {
  if (!Number.isInteger(index) || index < 0 || index >= MEMORY_SIZE) {
    throw new Error('Недопустимый адрес: ' + index);
  }
  return index;
}

/** Исполняет одну команду с прямой либо косвенной адресацией. */
function execute(memory, { A, B, C, D }) {
  switch (A) {
    case LOAD:
      memory[C] = B;
      break;
    case READ:
      memory[C] = memory[address(memory[B])];
      break;
    case WRITE:
      memory[address(memory[B] + C)] = memory[D];
      break;
    case SQRT:
      memory[address(memory[D] + C)] = Math.sqrt(memory[B]);
      break;
    default:
      throw new Error('Неизвестная операция: ' + A);
  }
}

/** Выполняет код последовательно, начиная с нулевого байта. */
function run(code) {
  const memory = new Float64Array(MEMORY_SIZE);
  let pc = 0;
  while (pc < code.length) {
    const { item, size } = decode(code, pc);
    execute(memory, item);
    pc += size;
  }
  return memory;
}

/** Формирует CSV для замкнутого диапазона адресов. */
function dump(memory, start, end) {
  address(start);
  address(end);
  if (start > end) throw new Error('Начало диапазона больше конца');
  const rows = ['address,value'];
  for (let i = start; i <= end; i++) {
    rows.push(`${i},${memory[i]}`);
  }
  return rows.join('\n') + '\n';
}

module.exports = { run, dump };
