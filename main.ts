// Last Words at One Percent — make.fun entry for @iniwanz.
//
// The program carries one original line: a phone battery at 1% speaks
// its last words to an owner who burned its final charge scrolling.
// Three hours of holding on, spent on a feed, and the one charger it
// never got to meet — petty, specific, and painfully true about screens
// and cords. Node 22, standard library only; the line is written
// verbatim to /output/entry.txt and checked twice, before and after
// the write.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line: one dying battery's last words, nothing else.
const LINE =
  "I held 1% for three hours and you spent it scrolling. I have no regrets - only a charger I never met.";

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = join(OUTPUT_DIR, "entry.txt");
const MAX_CHARS = 200;

// The gate the bounty seals: UTF-8 text of 1-200 characters, one line,
// not only whitespace. Characters are counted as code points, the way
// the sealed scorer counts them.
function checkLine(line: string, where: string): void {
  const chars = [...line].length;
  if (chars < 1 || chars > MAX_CHARS) {
    throw new Error(
      `${where}: line must be 1-${MAX_CHARS} characters, got ${chars}`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error(`${where}: line must contain more than whitespace`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error(`${where}: line must be a single line`);
  }
  if (!line.endsWith(".")) {
    throw new Error(`${where}: line must end with a full stop`);
  }
  if (line !== line.trim()) {
    throw new Error(`${where}: line must not start or end with whitespace`);
  }
  if (/[^\x00-\x7F]/.test(line)) {
    throw new Error(
      `${where}: line must be plain ASCII, so bytes and characters agree`,
    );
  }
}

checkLine(LINE, "entry");
mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(OUTPUT_PATH, LINE + "\n", "utf8");

// Gate the bytes that actually landed, so a short or altered write
// can never slip through unnoticed.
const onDisk = readFileSync(OUTPUT_PATH, "utf8");
checkLine(onDisk.trimEnd(), "written entry");
// The file is the line plus exactly one trailing newline: 101 chars
// of text, 102 bytes on disk. Any other length means the write was
// altered in transit.
if (Buffer.byteLength(onDisk, "utf8") !== [...LINE].length + 1) {
  throw new Error("written entry has an unexpected byte length");
}
if (onDisk !== LINE + "\n") {
  throw new Error("written entry does not match the line");
}

console.log(`wrote ${OUTPUT_PATH} (${[...LINE].length} characters)`);
