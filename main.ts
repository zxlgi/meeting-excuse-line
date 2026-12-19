// The Funniest Excuse for Missing a Meeting — make.fun one-line entry
//
// A meeting excuse lives or dies in the first three seconds. It has
// to sound, for just a moment, like something you might actually say
// to a manager — then the detail that ruins it has to arrive before
// anyone can ask a follow-up question. One line is exactly the right
// length for that: long enough to set the trap, too short to explain
// your way out of it.
//
// This script keeps the confirmed line as a single exact string,
// checks it against the bounty's limits (one line, at most 150
// characters, at most 20 words), and writes it with one trailing
// newline to the output directory. Node standard library only, so
// there is nothing to install and nothing to go stale.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry, byte for byte as confirmed.
//
// The comedy is in who holds the power. "I was on my way" is the
// most ordinary opening an excuse can have — it even sounds diligent.
// Then the obstacle turns out not to be traffic or a flat tyre but a
// houseplant, and not a wilting one that needed water: one organised
// enough to stage an intervention. An intervention implies concern,
// planning, and probably notes. And the subject, work-life balance,
// means the plant is not even wrong — which is why the narrator lost
// the argument and the meeting.
//
// Do not reword this. Swapping in a cat or a dog would make it a
// normal pet excuse; the plant's complete inability to speak or move
// is the whole joke.
const ENTRY =
  "I was on my way, but my houseplant staged an intervention about my work-life balance.";

// Bounty limits: a single line, 150 characters, 20 words.
const MAX_CHARACTERS = 150;
const MAX_WORDS = 20;

/**
 * Count words the way a reader would: runs separated by whitespace.
 *
 * Splitting on any run of whitespace (rather than one literal space)
 * matters because this runs before the double-space check below — a
 * malformed line should be reported for the rule it actually broke,
 * not handed a phantom extra word from an empty string between two
 * spaces. The hyphen in "work-life" keeps it one word, as intended.
 */
function countWords(line: string): number {
  return line.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Validate the line and throw a readable error if it breaks a rule.
 *
 * Failing loudly before writing anything is the point. A one-line
 * entry has no spare structure to absorb a stray newline or a double
 * space — an automated checker could reject the file before a human
 * ever gets to the houseplant.
 */
function validateEntry(line: string): void {
  if (line.length === 0) {
    throw new Error("Entry must not be empty.");
  }

  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("Entry must be a single line with no line breaks.");
  }

  if (line.length > MAX_CHARACTERS) {
    throw new Error(
      `Entry must be at most ${MAX_CHARACTERS} characters; got ${line.length}.`,
    );
  }

  const words = countWords(line);
  if (words > MAX_WORDS) {
    throw new Error(
      `Entry must be at most ${MAX_WORDS} words; got ${words}.`,
    );
  }

  // Reject padding rather than trimming it. A silent trim would hide
  // the fact that the source string is not the confirmed line, and
  // padding would count toward the character limit anyway.
  if (line !== line.trim()) {
    throw new Error("Entry must not have leading or trailing whitespace.");
  }

  // Plain prose, single spaces only. A double space would also
  // inflate a naive word count, which is a silly way to fail a
  // 20-word limit with a 15-word joke.
  if (/ {2,}/.test(line) || line.includes("\t")) {
    throw new Error("Entry must use single spaces only, with no tabs.");
  }

  // The confirmed line is printable ASCII, including the hyphen in
  // "work-life". Keeping it that way means character count and byte
  // count agree in every checker and terminal.
  if (!/^[\x20-\x7E]+$/.test(line)) {
    throw new Error("Entry must contain printable ASCII characters only.");
  }
}

function main(): void {
  validateEntry(ENTRY);

  // make.fun sets MAKEFUN_OUTPUT_DIR when it runs the entry; /output
  // is the conventional fallback, and a local test can point the
  // variable at a temp directory instead.
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

  mkdirSync(outputDir, { recursive: true });

  const outputPath = join(outputDir, "entry.txt");

  // Exactly one trailing newline: a properly terminated text line,
  // without adding a blank second line for a checker to object to.
  writeFileSync(outputPath, ENTRY + "\n", "utf8");

  console.log(`Entry written to ${outputPath}`);
  console.log(`Length: ${ENTRY.length}/${MAX_CHARACTERS} characters`);
  console.log(`Words: ${countWords(ENTRY)}/${MAX_WORDS}`);
  console.log(ENTRY);
}

main();
