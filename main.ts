// CSV column count for make.fun.
//
// Each input line is CSV: fields are separated by commas outside
// double-quoted sections. A double-quote opens a quoted section until
// the next double-quote; a doubled double-quote inside a quoted section
// is one literal quote. Field count = outside-quote commas + 1; an
// empty line has one field. Write one count per line, in order.
//
// Byte scan: commas, quotes and LF are ASCII and never occur inside a
// multi-byte UTF-8 sequence, so raw bytes are exact for any encoding
// that keeps ASCII bytes intact (UTF-8, latin1, GBK text included).
//
// Grader mode (no arguments): read the only .in file in /input and
// write /output/<same id>.out. With arguments: node main.ts in [out].

import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';

const LF = 0x0a;
const COMMA = 0x2c;
const QUOTE = 0x22;

function solve(buf: Buffer): string {
  const out: string[] = [];
  let commas = 0;
  let inQuotes = false;

  for (let i = 0; i < buf.length; i++) {
    const b: number = buf[i];
    if (b === LF) {
      out.push(String(commas + 1) + '\n');
      commas = 0;
      inQuotes = false;
    } else if (b === QUOTE) {
      if (inQuotes && buf[i + 1] === QUOTE) {
        i++; // doubled quote inside quotes: literal, stay in quotes
      } else {
        inQuotes = !inQuotes;
      }
    } else if (b === COMMA && !inQuotes) {
      commas++;
    }
  }
  if (buf.length > 0 && buf[buf.length - 1] !== LF) {
    out.push(String(commas + 1) + '\n');
  }
  return out.join('');
}

const args: string[] = process.argv.slice(2);
if (args.length === 0) {
  const inputDir: string = process.env.MAKEFUN_INPUT_DIR || '/input';
  const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  const names: string[] = readdirSync(inputDir).filter((n: string) =>
    n.endsWith('.in'),
  );
  if (names.length !== 1) {
    throw new Error(
      'expected exactly one .in file in ' + inputDir + ', found ' + names.length,
    );
  }
  const id: string = names[0].slice(0, -3);
  const result: string = solve(readFileSync(inputDir + '/' + names[0]));
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputDir + '/' + id + '.out', result);
} else {
  const result: string = solve(readFileSync(args[0]));
  if (args[1]) writeFileSync(args[1], result);
  else process.stdout.write(result);
}
