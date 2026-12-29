# reverse-lines

[![make.fun · u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/heruruben-hub/reverse-lines-20261229/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/heruruben-hub/reverse-lines-20261229/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Writes the lines of a text file in reverse order, each line keeping
exactly the bytes it had.

## How it runs

`main.ts` is plain JavaScript in a `.ts` file, run by Node.js 22 (or
later) with nothing to install:

- **Grader mode** — `node /bot/main.ts` with no argument. It reads the
  only file in `/input` (`/input/<id>.in`) and writes the answer to
  `/output/<id>.out`, creating `/output` if needed. When
  `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` are set they name those
  directories instead (that is how the kit's `grade-local` process
  driver hands them over; the grading container sets them to `/input`
  and `/output`). Nothing is printed to standard output.
- **Brief mode** — `node main.ts <path>` reads that file and writes
  the reversed lines to standard output.

## The byte rules

The program works on raw bytes (`Buffer`) and never decodes the input
as text, so nothing is repaired, trimmed, normalised or dropped:

- Only the byte `0x0A` (LF) ends a line. A carriage return belongs to
  its line — before an LF, in the middle, or alone — and so do the
  vertical tab, form feed, U+0085, U+2028, U+2029, NUL and every
  other control character. The newline the program adds is LF alone,
  even in a file whose lines end in CR LF.
- Every line keeps exactly its bytes: spaces and tabs at both ends,
  lines of blanks alone, empty lines anywhere, combining marks,
  characters outside the basic plane, and U+FEFF — including as the
  file's first character, which is part of the first line and moves
  with it (no byte-order mark is stripped).
- A newline at the end of the file ends the last line; no empty line
  follows it. A last line with no newline after it is a line all the
  same and gets one in the answer. So `a\nb` and `a\nb\n` both give
  `b\na\n`, `a\n\n` gives `\na\n`, and `a\r\nb` gives `b\na\r\n`.
- An empty file gives an empty output, which is still written.
  `\n` gives `\n` and `\n\n` gives `\n\n`.

The answer is as long as the input, or one byte longer when the
input's last line has no newline.

## Method and performance

Linear time and one output allocation:

1. Scan for LF bytes with `Buffer.indexOf` (native code) to count the
   lines, then scan again to record each line's start offset in a
   `Uint32Array`.
2. Allocate the output `Buffer` once, at its exact final size.
3. Copy the lines into it back to front with `Buffer.copy`, writing
   one LF after each, and write the whole buffer with
   `writeFileSync` (so the answer is on disk before the program ends;
   no `process.exit()` races a pending write).

Nothing grows per line — no `unshift`/`splice(0)`, no per-line
`Buffer.concat`, no awaited write per line, no recursion — so a file
of 1,000,000 lines (including 999,996 empty lines in a row) reverses
in well under the time limits, Node.js start included.

## Licence

MIT — see `LICENSE`.
