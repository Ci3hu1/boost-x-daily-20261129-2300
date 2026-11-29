// Tests for main.ts — run with: npm test  (node --test tests/test_main.mjs)
// main.ts is TypeScript; Node 22.18+ runs it directly (type stripping).
// The tests drive it through a scratch bot directory (MAKEFUN_BOT_DIR)
// so the repository's own stand-in POSTS.json is never overwritten.

import test from "node:test";
import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const repoDir = dirname(dirname(fileURLToPath(import.meta.url)));
const mainTs = join(repoDir, "main.ts");

function runMain(botDir, outDir) {
  return spawnSync(process.execPath, [mainTs], {
    cwd: repoDir,
    env: { ...process.env, MAKEFUN_BOT_DIR: botDir, MAKEFUN_OUTPUT_DIR: outDir },
    encoding: "utf8",
  });
}

function makeScratch() {
  const root = mkdtempSync(join(tmpdir(), "boost-x-2300-test-"));
  const botDir = join(root, "bot");
  const outDir = join(root, "out");
  mkdirSync(botDir, { recursive: true });
  mkdirSync(outDir, { recursive: true });
  return { root, botDir, outDir };
}

const THREE_POSTS = {
  posts: [
    "https://x.com/ci3hu1/status/2126921423385944263",
    "https://x.com/ci3hu1/status/2127044154693984262",
    "https://x.com/ci3hu1/status/2127104047454748981",
  ],
};

test("valid POSTS.json copies byte-identical with mode 0644", () => {
  const { root, botDir, outDir } = makeScratch();
  try {
    const source = join(botDir, "POSTS.json");
    writeFileSync(source, JSON.stringify(THREE_POSTS, null, 2));
    const res = runMain(botDir, outDir);
    assert.equal(res.status, 0, res.stderr);
    const target = join(outDir, "POSTS.json");
    assert.equal(readFileSync(target, "utf8"), readFileSync(source, "utf8"));
    assert.equal(statSync(target).mode & 0o777, 0o644);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("two runs write the same bytes (determinism)", () => {
  const { root, botDir } = makeScratch();
  try {
    writeFileSync(join(botDir, "POSTS.json"), JSON.stringify(THREE_POSTS));
    const first = join(root, "out-a");
    const second = join(root, "out-b");
    assert.equal(runMain(botDir, first).status, 0);
    assert.equal(runMain(botDir, second).status, 0);
    assert.equal(
      readFileSync(join(first, "POSTS.json"), "utf8"),
      readFileSync(join(second, "POSTS.json"), "utf8"),
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("malformed JSON is refused", () => {
  const { root, botDir, outDir } = makeScratch();
  try {
    writeFileSync(join(botDir, "POSTS.json"), "{not json");
    const res = runMain(botDir, outDir);
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /not valid JSON/);
    assert.equal(existsSync(join(outDir, "POSTS.json")), false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("stand-in POSTS.json is refused", () => {
  const { root, botDir, outDir } = makeScratch();
  try {
    writeFileSync(
      join(botDir, "POSTS.json"),
      JSON.stringify({ posts: ["https://x.com/<handle>/status/<id>"] }),
    );
    const res = runMain(botDir, outDir);
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /not an X post address/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("more than 4 posts is refused", () => {
  const { root, botDir, outDir } = makeScratch();
  try {
    const posts = Array.from(
      { length: 5 },
      (_, i) => `https://x.com/ci3hu1/status/212692142338594426${i}`,
    );
    writeFileSync(join(botDir, "POSTS.json"), JSON.stringify({ posts }));
    const res = runMain(botDir, outDir);
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /1 to 4 posts/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("zero posts is refused", () => {
  const { root, botDir, outDir } = makeScratch();
  try {
    writeFileSync(join(botDir, "POSTS.json"), JSON.stringify({ posts: [] }));
    const res = runMain(botDir, outDir);
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /1 to 4 posts/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("non-X url is refused", () => {
  const { root, botDir, outDir } = makeScratch();
  try {
    writeFileSync(
      join(botDir, "POSTS.json"),
      JSON.stringify({ posts: ["https://example.com/ci3hu1/status/1234567890123456789"] }),
    );
    const res = runMain(botDir, outDir);
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /not an X post address/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("missing POSTS.json is refused", () => {
  const { root, botDir, outDir } = makeScratch();
  try {
    const res = runMain(botDir, outDir);
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /POSTS\.json not found/);
    assert.equal(existsSync(join(outDir, "POSTS.json")), false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("twitter.com address passes", () => {
  const { root, botDir, outDir } = makeScratch();
  try {
    writeFileSync(
      join(botDir, "POSTS.json"),
      JSON.stringify({ posts: ["https://twitter.com/ci3hu1/status/2126921423385944263"] }),
    );
    const res = runMain(botDir, outDir);
    assert.equal(res.status, 0, res.stderr);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the repo's own stand-in POSTS.json is refused by main.ts", () => {
  const res = spawnSync(process.execPath, [mainTs], {
    cwd: repoDir,
    env: {
      ...process.env,
      MAKEFUN_BOT_DIR: repoDir,
      MAKEFUN_OUTPUT_DIR: join(repoDir, "out"),
    },
    encoding: "utf8",
  });
  assert.notEqual(res.status, 0);
  assert.match(res.stderr, /not an X post address/);
});
