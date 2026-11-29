// boost-x-daily-20261129-2300 — entry program.
//
// What this bounty actually scores is the X posts themselves: their
// reposts, quotes and likes, read by the house through FxTwitter at the
// deadline. This program does not score anything. Its only job is to
// hand the grader the list of those posts, exactly as written in
// POSTS.json at the repository root: read the file, check it is a
// well-formed list of 1 to 4 real X post addresses, and write the very
// same bytes to the output location, with mode 0644. Anything wrong
// with the list is a hard failure with a specific message and a
// non-zero exit, so a bad list can never slip through silently.
//
// Where the bytes go, first match wins:
//   1. $MAKEFUN_OUTPUT_DIR/POSTS.json, when MAKEFUN_OUTPUT_DIR is set
//   2. /output/POSTS.json, when /output exists as a directory
//   3. ./out/POSTS.json in the current directory
// Where they come from: $MAKEFUN_BOT_DIR/POSTS.json when set, otherwise
// the POSTS.json sitting next to this script.
//
// Node 22+, standard library only. No network, no clock, no files
// outside the repository. Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR ?? scriptDir;
const sourcePath = join(botDir, "POSTS.json");

// One X post address, as X's Share button gives it: x.com or
// twitter.com (with optional www./mobile. prefix), /status/<digits>
// or /i/web/status/<digits>. The id must be digits only, so the
// stand-in address the repository ships with ("<handle>"/"<id>")
// is rejected here on purpose until real post addresses are filled in.
const X_POST_ADDRESS =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/\s]+\/(status|i\/web\/status)\/\d+$/;

function readSource(): Buffer {
  if (!existsSync(sourcePath)) {
    throw new Error(`POSTS.json not found at ${sourcePath}`);
  }
  return readFileSync(sourcePath);
}

function checkPosts(raw: Buffer): void {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.toString("utf8"));
  } catch (error) {
    throw new Error(
      `POSTS.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error(`POSTS.json must be a JSON object of the form {"posts": [...]}`);
  }
  const posts: unknown = (parsed as Record<string, unknown>).posts;
  if (!Array.isArray(posts)) {
    throw new Error(`POSTS.json "posts" must be an array`);
  }
  if (posts.length < 1 || posts.length > 4) {
    throw new Error(`POSTS.json must list 1 to 4 posts, but lists ${posts.length}`);
  }
  for (const entry of posts) {
    if (typeof entry !== "string" || !X_POST_ADDRESS.test(entry.trim())) {
      throw new Error(`POSTS.json holds an entry that is not an X post address: ${JSON.stringify(entry)}`);
    }
  }
}

function outputPath(): string {
  const envDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (envDir !== undefined && envDir.trim().length > 0) {
    return join(envDir, "POSTS.json");
  }
  if (existsSync("/output") && statSync("/output").isDirectory()) {
    return "/output/POSTS.json";
  }
  return join(process.cwd(), "out", "POSTS.json");
}

function main(): void {
  try {
    const bytes = readSource();
    checkPosts(bytes);
    const target = outputPath();
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, bytes);
    chmodSync(target, 0o644);
    const count = (JSON.parse(bytes.toString("utf8")) as { posts: string[] }).posts.length;
    console.log(`Wrote ${bytes.length} bytes (${count} post${count === 1 ? "" : "s"}) to ${target}`);
  } catch (error) {
    console.error(`main.ts failed: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}

main();
