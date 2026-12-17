'use strict';

const fs = require('node:fs');
const { parse, formatFields } = require('./parser');

const HELP = 'node src/cli.js asm input.asm output.bin [--test|--ir]';

/** Читает исходный файл и выводит поля для первого этапа. */
function assemble(input, output, mode) {
  const items = parse(fs.readFileSync(input, 'utf8'));
  if (mode) items.forEach(item => console.log(formatFields(item)));
}

/** Проверяет аргументы перед запуском. */
function main([command, input, output, ...options]) {
  const [mode] = options;
  const valid = [undefined, '--test', '--ir'].includes(mode);
  if (command !== 'asm' || !output || !valid || options.length > 1) {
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
