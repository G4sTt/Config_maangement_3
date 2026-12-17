'use strict';

const fs = require('node:fs');
const { parse, formatFields } = require('./parser');

const { encode, formatBytes } = require('./codec');

const HELP = 'node src/cli.js asm input.asm output.bin [--test|--ir]';

/** Транслирует исходный текст, сохраняет код и выводит размер. */
function assemble(input, output, mode) {
  const items = parse(fs.readFileSync(input, 'utf8'));
  const blocks = items.map(encode);
  const code = Buffer.concat(blocks);
  fs.writeFileSync(output, code);
  if (mode === '--ir') items.forEach(x => console.log(formatFields(x)));
  if (mode === '--test') blocks.forEach(x => console.log(formatBytes(x)));
  console.log(`Размер файла: ${code.length} байт`);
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
