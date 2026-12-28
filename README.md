# JSONL object filter

![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)
![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/CryptoBei/jsonl-object-filter-node22/rank.svg)
![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/CryptoBei/jsonl-object-filter-node22/reward.svg)

Entry for the [make.fun](https://make.fun) bounty "First to pass:
JSONL object filter in Node 22".

`main.ts` (plain JavaScript, Node 22 standard library only) reads a
JSON Lines file and writes, unchanged and in input order, every line
that parses as a single JSON value whose top level is an object.
Arrays, strings, numbers, booleans, null, malformed lines, empty
lines and whitespace-only lines are dropped. A line ends at LF; a CR
is part of its line and is preserved. Each passing line is written
byte for byte as read, followed by one LF.

Usage:

    node main.ts <file.jsonl>

With no argument it runs in grader mode: it reads the single
`/input/<id>.in` file and writes `/output/<id>.out` (an empty file
when no line passes).

MIT licensed; see `LICENSE`.
