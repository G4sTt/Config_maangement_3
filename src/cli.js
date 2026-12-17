'use strict';

const path = require('node:path');
const fs = require('node:fs');
const { parse, formatFields } = require('./parser');
const { encode, formatBytes } = require('./codec');
const { run, dump } = require('./vm');

const HELP = [
  'node src/cli.js asm input.asm output.bin [--test|--ir]',
  'node src/cli.js vm input.bin dump.csv start end',
].join('\n');
const MAX_OPTIONS = 1;
const RANGE_ARGS = 2;

/** Транслирует исходный текст, сохраняет код и выводит размер. */
function assemble(input, output, mode) {
  const items = parse(fs.readFileSync(input, 'utf8'));
  const blocks = items.map(encode);
  const code = Buffer.concat(blocks);
  fs.writeFileSync(output, code);
  if (mode === '--ir') items.forEach(x => console.log(formatFields(x)));
  if (mode === '--test') blocks.forEach(x => console.log(formatBytes(x)));
  console.log(`Размер файла в байтах: ${code.length}`);
}

/** Запускает УВМ и записывает выбранный участок данных. */
function interpret(input, output, range) {
  if (range.length !== RANGE_ARGS || !range.every(x => /^\d+$/.test(x))) {
    throw new Error(HELP);
  }
  const memory = run(fs.readFileSync(input));
  fs.writeFileSync(output, dump(memory, ...range.map(Number)));
}

/** Проверяет аргументы перед запуском. */
function main([command, input, output, ...options]) {
  if (!input || !output) throw new Error(HELP);
  if (path.resolve(input) === path.resolve(output)) throw new Error(HELP);
  if (command === 'vm') return interpret(input, output, options);
  const [mode] = options;
  const valid = [undefined, '--test', '--ir'].includes(mode);
  if (command !== 'asm' || !valid || options.length > MAX_OPTIONS) {
    throw new Error(HELP);
  }
  assemble(input, output, mode);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
