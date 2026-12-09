import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { run } from "./index.mjs";
test("behavior 1", async () =>
  assert.deepEqual(
    await run({
      text: "1\n00:00:01,000 --> 00:00:02,500\nHello",
      offsetMs: 500,
    }),
    "1\n00:00:01,500 --> 00:00:03,000\nHello\n",
  ));
test("behavior 2", async () =>
  assert.deepEqual(
    await run({
      text: "1\n00:00:00,100 --> 00:00:01,000\nHi",
      offsetMs: -500,
      clamp: true,
    }),
    "1\n00:00:00,000 --> 00:00:00,500\nHi\n",
  ));
test("behavior 3", async () =>
  assert.deepEqual(await run({ text: "", offsetMs: 0 }), ""));
test("invalid input 1", async () =>
  assert.rejects(async () =>
    run({ text: "1\n00:00:00,100 --> 00:00:01,000\nHi", offsetMs: -500 }),
  ));
test("invalid input 2", async () =>
  assert.rejects(async () =>
    run({ text: "1\n00:00:03,000 --> 00:00:01,000\nHi", offsetMs: 0 }),
  ));
test("CLI uses stdin and returns JSON", () => {
  const r = spawnSync(process.execPath, ["cli.mjs"], {
    input:
      '{"text":"1\\n00:00:01,000 --> 00:00:02,500\\nHello","offsetMs":500}',
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(
    JSON.parse(r.stdout),
    "1\n00:00:01,500 --> 00:00:03,000\nHello\n",
  );
});
test("CLI rejects malformed JSON", () => {
  const r = spawnSync(process.execPath, ["cli.mjs"], {
    input: "{",
    encoding: "utf8",
  });
  assert.equal(r.status, 1);
  assert.ok(r.stderr.length > 0);
});

test("library preserves the caller input", async () => {
  const input = JSON.parse(
    '{"text":"1\\n00:00:01,000 --> 00:00:02,500\\nHello","offsetMs":500}',
  );
  const copy = structuredClone(input);
  await run(input);
  assert.deepEqual(input, copy);
});
test("CLI accepts a JSON file path", () => {
  const r = spawnSync(process.execPath, ["cli.mjs", "example.json"], {
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotThrow(() => JSON.parse(r.stdout));
});
test("CLI reports unreadable input files", () => {
  const r = spawnSync(
    process.execPath,
    ["cli.mjs", "__missing_input_file__.json"],
    { encoding: "utf8" },
  );
  assert.equal(r.status, 1);
  assert.equal(r.stdout, "");
  assert.ok(r.stderr.length > 0);
});

test("carries milliseconds across hour boundaries", () =>
  assert.equal(
    run({ text: "1\n00:59:59,999 --> 01:00:00,000\nx", offsetMs: 1 }),
    "1\n01:00:00,000 --> 01:00:00,001\nx\n",
  ));
