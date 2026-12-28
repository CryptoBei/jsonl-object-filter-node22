// JSONL object filter (Node 22, standard library only).
//
// Usage:
//   node main.ts <file.jsonl>   -> passing lines to stdout
//   node main.ts                -> grader mode: read the single
//                                  /input/<id>.in file and write
//                                  /output/<id>.out
//
// A line ends at LF (0x0A) and nowhere else; a CR is part of its
// line. A line passes when the whole line parses as one RFC 8259
// JSON value whose top level is an object. Passing lines are
// written byte for byte as read, each followed by one LF, in
// input order. Every other line is dropped.

const fs = require("node:fs");
const path = require("node:path");
const { isUtf8 } = require("node:buffer");

const LF = 0x0a;
const CR = 0x0d;
const TAB = 0x09;
const SPACE = 0x20;
const LBRACE = 0x7b; // {
const LF_BUFFER = Buffer.from([LF]);

// Decide whether one line (bytes without the terminating LF)
// is a single JSON object. The original bytes are never
// modified; this only answers yes or no.
function isObjectLine(line) {
  // Fast pre-check: the first non-whitespace byte must be '{'.
  // JSON whitespace is space, tab, CR and LF; LF cannot occur
  // inside a line, so only the other three are skipped here.
  // Any other leading byte (including '[', '"', a digit, a
  // form feed or a byte-order mark) cannot start an object.
  let i = 0;
  const n = line.length;
  while (i < n) {
    const b = line[i];
    if (b === SPACE || b === TAB || b === CR) {
      i += 1;
    } else {
      break;
    }
  }
  if (i >= n || line[i] !== LBRACE) {
    return false;
  }

  // A line that is not valid UTF-8 is not valid JSON text.
  if (!isUtf8(line)) {
    return false;
  }

  // JSON.parse accepts exactly the RFC 8259 grammar: it rejects
  // trailing junk, a second value, bad numbers, bad escapes and
  // raw control characters in strings, while allowing duplicate
  // keys, empty keys, lone surrogate escapes and huge numbers.
  let value;
  try {
    value = JSON.parse(line.toString("utf8"));
  } catch {
    return false;
  }
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

// Filter a whole file held in memory (at most 20,000,000 bytes)
// and return the output bytes.
function filterBuffer(data) {
  const chunks = [];
  let start = 0;
  const n = data.length;
  while (start < n) {
    let end = data.indexOf(LF, start);
    if (end === -1) {
      end = n; // last line with no LF after it
    }
    const line = data.subarray(start, end);
    if (isObjectLine(line)) {
      chunks.push(line, LF_BUFFER);
    }
    if (end === n) {
      break;
    }
    start = end + 1;
  }
  // An empty file has no lines; a file ending in LF has no
  // further line after it. Both fall out of the loop above.
  return Buffer.concat(chunks);
}

function main() {
  const arg = process.argv[2];
  if (arg !== undefined) {
    const data = fs.readFileSync(arg);
    const out = filterBuffer(data);
    if (out.length > 0) {
      fs.writeSync(1, out);
    }
    return;
  }

  // Grader mode: one input file, answer to the matching output
  // file. The answer file is written even when it is empty.
  // Outside a container the local grader stands directories in
  // for the /input and /output mounts through the environment.
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const names = fs.readdirSync(inputDir);
  let inputName = null;
  for (const name of names) {
    if (name.endsWith(".in")) {
      inputName = name;
      break;
    }
  }
  if (inputName === null && names.length > 0) {
    inputName = names[0];
  }
  if (inputName === null) {
    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(path.join(outputDir, "output.out"), Buffer.alloc(0));
    return;
  }
  const id = inputName.endsWith(".in")
    ? inputName.slice(0, -3)
    : path.parse(inputName).name;
  const data = fs.readFileSync(path.join(inputDir, inputName));
  const out = filterBuffer(data);
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, id + ".out"), out);
}

main();
