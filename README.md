# subtitle-shift

Shift SRT subtitle timestamps and validate cue timing while preserving cue text.

Synchronize subtitle files when video has a different opening offset.

## Run

Requires Node.js 22 or newer. No dependencies, installation, account, or network access required.

```sh
node cli.mjs example.json
# Or pipe a JSON request to stdin:
node cli.mjs < example.json
node --test
```

## Input

text is SRT subtitle content; offsetMs is an integer; optional clamp (default false) clamps negative timestamps to zero.

```json
{
  "text": "1\n00:00:01,000 --> 00:00:02,500\nHello",
  "offsetMs": 500
}
```

## Output

```json
"1\n00:00:01,500 --> 00:00:03,000\nHello\n"
```

Normalized SRT text with CRLF converted to LF. Cue ordering and text are retained.

## Library

```js
import { run } from "./index.mjs";
const result = await run({
  text: "1\n00:00:01,000 --> 00:00:02,500\nHello",
  offsetMs: 500,
});
```

The CLI accepts a UTF-8 JSON file path as its only argument, or reads JSON from standard input. It writes JSON to stdout. Invalid input produces an error on stderr and exit code 1. It does not modify input files.

## Scope and limits

SRT only; no WebVTT, styling conversion, or frame-rate adjustment. Overlapping cues are allowed. Negative shifted times fail unless clamping is enabled.

Version 0.1.0 is an initial implementation. Review results before using them in a production workflow.

## Development

Run `node --test` after changes. Tests cover examples, edge cases, invalid input, and the CLI protocol. Contributions should include a reproducible example and a regression test.

## License

MIT. See [LICENSE](LICENSE).
