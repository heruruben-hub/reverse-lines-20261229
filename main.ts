// Reverse the lines of a file, byte for byte.
//
// Only the byte 0x0A (LF) ends a line. The program works entirely on
// Buffers and never decodes the input as text, so every other byte --
// CR, VT, FF, NUL, the UTF-8 bytes of U+0085 / U+2028 / U+2029 /
// U+FEFF, spaces and tabs at either end of a line -- stays exactly
// where it was inside its line.
//
// A trailing LF ends the last line (no empty line follows it); a last
// line without an LF is still a line and gains one in the output.
// An empty file produces an empty output.
//
// Grader mode (no argument): read the only file /input/<id>.in and
// write /output/<id>.out. MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR, when
// set, name those directories instead (the kit's grade-local process
// driver hands them over that way; the container sets them to /input
// and /output).
// Brief mode (one argument): read that path, write the answer to
// standard output.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LF = 0x0a;

function reverseLines(input) {
  const length = input.length;
  if (length === 0) {
    return Buffer.alloc(0);
  }

  const endsWithLf = input[length - 1] === LF;

  // Count the lines: one per LF, plus one more for a final line that
  // has no LF after it. Buffer.indexOf scans in native code, so this
  // pass and the next are both linear and fast even for 1,000,000
  // lines.
  let lineCount = endsWithLf ? 0 : 1;
  for (let at = input.indexOf(LF); at !== -1; at = input.indexOf(LF, at + 1)) {
    lineCount += 1;
  }

  // Record where each line starts. A line's content runs from its
  // start to just before the LF that ends it (or to the end of the
  // file for a final line without one).
  const starts = new Uint32Array(lineCount);
  starts[0] = 0;
  let line = 1;
  for (let at = input.indexOf(LF); at !== -1 && line < lineCount; at = input.indexOf(LF, at + 1)) {
    starts[line] = at + 1;
    line += 1;
  }

  // The answer holds the same bytes as the input, plus one LF when
  // the input's last line had none: allocate it once, in full.
  const output = Buffer.alloc(length + (endsWithLf ? 0 : 1));

  // Copy the lines back to front, each followed by a single LF.
  let outAt = 0;
  for (let i = lineCount - 1; i >= 0; i -= 1) {
    const start = starts[i];
    let end;
    if (i + 1 < lineCount) {
      end = starts[i + 1] - 1; // exclude this line's LF
    } else {
      end = endsWithLf ? length - 1 : length;
    }
    if (end > start) {
      input.copy(output, outAt, start, end);
      outAt += end - start;
    }
    output[outAt] = LF;
    outAt += 1;
  }

  return output;
}

const argument = process.argv[2];

if (argument !== undefined) {
  process.stdout.write(reverseLines(readFileSync(argument)));
} else {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const names = readdirSync(inputDir).filter((name) => name.endsWith(".in"));
  if (names.length !== 1) {
    throw new Error(`expected exactly one .in file in ${inputDir}, found ${names.length}`);
  }
  const id = names[0].slice(0, -".in".length);
  const answer = reverseLines(readFileSync(join(inputDir, names[0])));
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, `${id}.out`), answer);
}
