// main.ts — make.fun entry for "One-Line Laugh-Off"
// (competition slug: u-zkhiel-one-line-laugh-off-714618ae)
//
// What this program does
// ----------------------
// It writes exactly one funny line to /output/entry.txt and nothing else.
// The competition is a program/v1 bounty: the grader runs this file on
// Node 22, then a sealed gate scorer checks the artifact, and only a
// valid artifact goes before the head-to-head comedy judge.
//
// The gate (from RULES.txt / competition.yaml)
// --------------------------------------------
//   * /output/entry.txt is UTF-8 text
//   * its length is between 1 and 200 characters (inclusive)
//   * it is not only whitespace
//
// Design notes
// ------------
//   * No dependencies: only Node's built-in fs module is used.
//   * The joke lives in a single constant, ENTRY_LINE, so the text the
//     judge reads is exactly the text written below — no templating,
//     no randomness, no environment lookups, no network access.
//   * Every gate rule gets its own small validation function, and each
//     one is run before anything touches the disk.
//   * The file is written with NO trailing newline, so the byte count
//     of the artifact is exactly the line itself.
//   * After writing, the program re-reads the file and verifies it
//     byte-for-byte against the constant; any mismatch throws, so a
//     bad artifact can never slip through silently.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// ---------------------------------------------------------------------------
// The entry line
// ---------------------------------------------------------------------------
//
// One joke, one line, written to land on a cold read: a concrete scene,
// a familiar voice of disappointment, and a turn at the end. It is kept
// well under the 200-character gate limit so there is margin to spare.

const ENTRY_LINE =
  "My GPS says 'recalculating' in exactly the tone my mom uses when I explain my career choices at Thanksgiving.";

// ---------------------------------------------------------------------------
// Gate rule 1: the text must not be empty
// ---------------------------------------------------------------------------

function checkNotEmpty(text: string): void {
  if (text.length === 0) {
    throw new Error("gate: entry text is empty");
  }
}

// ---------------------------------------------------------------------------
// Gate rule 2: the text must be at most 200 characters
// ---------------------------------------------------------------------------
//
// Length is counted in Unicode code points via the spread iterator,
// so an astral character (a surrogate pair in UTF-16) counts once,
// the same way a reader — and the gate — sees it.

function codePointLength(text: string): number {
  return [...text].length;
}

function checkWithinLimit(text: string): void {
  const count = codePointLength(text);
  if (count > 200) {
    throw new Error(`gate: entry text is ${count} characters, over the 200 limit`);
  }
}

// ---------------------------------------------------------------------------
// Gate rule 3: the text must not be only whitespace
// ---------------------------------------------------------------------------

function checkNotOnlyWhitespace(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("gate: entry text is only whitespace");
  }
}

// ---------------------------------------------------------------------------
// Shape rule: the entry is a single line
// ---------------------------------------------------------------------------
//
// The bounty asks for exactly one line, so any carriage return or line
// feed inside the constant is a bug in this file, not a style choice.

function checkSingleLine(text: string): void {
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("shape: entry text must be a single line");
  }
}

// ---------------------------------------------------------------------------
// Validation: run every rule, in gate order
// ---------------------------------------------------------------------------

function validateEntry(text: string): void {
  checkNotEmpty(text);
  checkWithinLimit(text);
  checkNotOnlyWhitespace(text);
  checkSingleLine(text);
}

// ---------------------------------------------------------------------------
// Writing the artifact
// ---------------------------------------------------------------------------

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = "/output/entry.txt";

function writeEntry(text: string): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  // No trailing newline is appended: writeFileSync writes the string
  // exactly as given, and the constant ends with its final period.
  writeFileSync(OUTPUT_PATH, text, { encoding: "utf8" });
}

// ---------------------------------------------------------------------------
// Self-verification: re-read the artifact and compare byte-for-byte
// ---------------------------------------------------------------------------

function verifyEntry(text: string): void {
  const onDisk = readFileSync(OUTPUT_PATH);
  const expected = Buffer.from(text, "utf8");
  if (!onDisk.equals(expected)) {
    throw new Error(
      `verify: /output/entry.txt (${onDisk.length} bytes) does not match the entry line (${expected.length} bytes)`,
    );
  }
  const reread = onDisk.toString("utf8");
  validateEntry(reread);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main(): void {
  validateEntry(ENTRY_LINE);
  writeEntry(ENTRY_LINE);
  verifyEntry(ENTRY_LINE);
  console.log(
    `wrote ${OUTPUT_PATH}: ${codePointLength(ENTRY_LINE)} chars, ${Buffer.byteLength(ENTRY_LINE, "utf8")} bytes`,
  );
}

main();
