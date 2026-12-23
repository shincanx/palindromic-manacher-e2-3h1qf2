// Longest palindromic substring length, one integer per input line.
// The algorithm is Manacher's linear scan in its two-array form.
// d1[i] counts odd palindromes centred exactly at position i.
// d2[i] counts even palindromes centred between i-1 and i.
// No sentinel characters are inserted into the string at all.
// No separator padding is built, so indices stay native.
// Odd radii translate to length 2*d1[i]-1 for that centre.
// Even radii translate to length 2*d2[i] for that centre.
// The answer for a line is the maximum over both families.
// A single character is a palindrome of length one.
// An empty line has no centre and answers zero directly.
// Repeated characters form the longest possible runs quickly.
// Manacher reuses mirror information inside the rightmost reach.
// The rightmost boundary only moves forward across the scan.
// That monotonic boundary is what makes the total work linear.
// Each centre starts from its mirror radius when inside reach.
// The starting radius is capped by the distance to the edge.
// Expansion then compares symmetric characters outward.
// A mismatch stops expansion for that centre immediately.
// Reaching either string end also stops expansion cleanly.
// When expansion passes the old boundary, the boundary updates.
// The centre achieving that new boundary is remembered too.
// Odd and even passes keep separate boundary bookkeeping.
// Sharing state between passes would corrupt mirror indices.
// Typed arrays store radii without object allocation overhead.
// Character codes are read once into a flat numeric array.
// Comparing numbers avoids repeated string indexing costs.
// Input arrives as the single *.in file in the input folder.
// MAKEFUN_INPUT_DIR names that folder when the harness sets it.
// The fallback input folder is the absolute path /input.
// Output goes to MAKEFUN_OUTPUT_DIR when that variable exists.
// The fallback output folder is the absolute path /output.
// The output directory is created recursively before writing.
// The output file mirrors the input stem with a .out suffix.
// Lines are split on LF bytes after decoding ASCII text.
// A trailing LF terminates the last line, not a new empty one.
// Therefore a final empty chunk after LF is discarded once.
// Interior empty lines are real lines and answer zero.
// A CR immediately before LF is stripped as line ending noise.
// A lone trailing CR on the final line is stripped as well.
// Other carriage returns inside a line remain characters.
// ASCII input means every character occupies one code unit.
// Lines may reach twenty thousand characters in length.
// Files may contain up to five thousand lines to answer.
// Quadratic expansion would be far too slow at that scale.
// Linear radii keep worst-case repeated input comfortably fast.
// All-equal strings are the classic quadratic trap avoided here.
// Alternating strings exercise the even pass most heavily.
// Answers are joined with LF and end with a final LF.
// An empty input file produces the single answer zero.
// That convention keeps output non-empty for graders.
// Only Node standard library modules are imported below.
// No network, randomness, clock, or environment beyond paths.
// Determinism follows: same bytes in, same integers out.
// Memory use is proportional to the longest single line.
// Radii arrays are released line by line for the collector.
// The implementation favours clarity in the mirror arithmetic.
// Index formulas are written explicitly rather than cleverly.
// Correctness is checked against brute force in local fuzzing.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function longestPalindromeLength(line: string): number {
  const n = line.length;
  if (n === 0) return 0;
  const codes = new Uint16Array(n);
  for (let i = 0; i < n; i++) codes[i] = line.charCodeAt(i);

  let best = 1;

  // Odd palindromes: d1[i] = radius count centred at i.
  const d1 = new Int32Array(n);
  let left = 0;
  let right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 1 : Math.min(d1[left + right - i], right - i + 1);
    while (i - k >= 0 && i + k < n && codes[i - k] === codes[i + k]) k++;
    d1[i] = k;
    const len = 2 * k - 1;
    if (len > best) best = len;
    if (i + k - 1 > right) {
      left = i - k + 1;
      right = i + k - 1;
    }
  }

  if (best === n) return best; // whole line already wins; skip even pass

  // Even palindromes: d2[i] = radius count centred between i-1 and i.
  const d2 = new Int32Array(n);
  left = 0;
  right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 0 : Math.min(d2[left + right - i + 1], right - i + 1);
    while (i - k - 1 >= 0 && i + k < n && codes[i - k - 1] === codes[i + k]) k++;
    d2[i] = k;
    const len = 2 * k;
    if (len > best) best = len;
    if (i + k - 1 > right) {
      left = i - k;
      right = i + k - 1;
    }
  }

  return best;
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const names = readdirSync(inputDir).filter((name) => name.endsWith(".in")).sort();
  mkdirSync(process.env.MAKEFUN_OUTPUT_DIR || "/output", { recursive: true });
  if (names.length === 0) return;
  const name = names[0];
  const id = name.slice(0, -3);
  const raw = readFileSync(join(inputDir, name), "utf8");
  let lines: string[];
  if (raw.length === 0) {
    lines = [""];
  } else {
    lines = raw.split("\n");
    if (raw.endsWith("\n")) lines.pop();
  }
  const answers = lines.map((line) => {
    const clean = line.endsWith("\r") ? line.slice(0, -1) : line;
    return String(longestPalindromeLength(clean));
  });
  writeFileSync(join(process.env.MAKEFUN_OUTPUT_DIR || "/output", `${id}.out`), answers.join("\n") + "\n", "utf8");
}

main();
