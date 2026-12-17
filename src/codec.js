'use strict';

const { LAYOUT, instruction } = require('./isa');

const OPCODE_BITS = 5;
const BYTE_BITS = 8;

/** Определяет длину команды с округлением вверх до целого байта. */
function byteLength(opcode) {
  const widths = LAYOUT[opcode];
  if (!widths) throw new Error('Неизвестный код операции: ' + opcode);
  const total = widths.reduce((sum, width) => sum + width, 0);
  return Math.ceil(total / BYTE_BITS);
}

/** Упаковывает проверенные поля без 32-битных сдвигов JavaScript. */
function encode(item) {
  const bytes = Buffer.alloc(byteLength(item.A));
  let word = 0;
  let shift = 0;
  LAYOUT[item.A].forEach((width, index) => {
    word += item['ABCD'[index]] * 2 ** shift;
    shift += width;
  });
  bytes.writeUIntLE(word, 0, bytes.length);
  return bytes;
}

/** Представляет байты шестнадцатеричными парами. */
function formatBytes(bytes) {
  const hex = byte => '0x' + byte.toString(16).toUpperCase().padStart(2, '0');
  return Array.from(bytes, hex).join(', ');
}

/** Читает одну команду, проверяя длину и биты заполнения. */
function decode(code, pc) {
  const opcode = code[pc] % (2 ** OPCODE_BITS);
  const size = byteLength(opcode);
  if (pc + size > code.length) {
    throw new Error('Неполная команда на позиции ' + pc);
  }
  let word = code.readUIntLE(pc, size);
  const values = LAYOUT[opcode].map(width => {
    const base = 2 ** width;
    const value = word % base;
    word = Math.floor(word / base);
    return value;
  });
  if (word) throw new Error('Ненулевые биты заполнения на позиции ' + pc);
  return { item: instruction(opcode, values.slice(1)), size };
}

module.exports = { encode, formatBytes, decode };
