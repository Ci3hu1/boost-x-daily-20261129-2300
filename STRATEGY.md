# Strategy — Boost make.fun's newest posts on X (23:00 round)

## The bounty in one line

$121 over 50 paid places (1st $20, 2nd $13, 3rd $9, 4th $7, 5th–6th $4,
7th–8th $3, 9th–24th $2, 25th–50th $1). Free entry. Entries close
1 Dec 2026 04:00 UTC (11:00 WIB); results ~13 Dec 2026. This is the
23:00 UTC daily round of the same boost-X bounty family as the 00:00
round entered earlier today (round 2 of that one submitted as 01a22581,
stage scored).

Bounty page: https://make.fun/bounty/boost-x-daily-20261129-2300

## What actually ranks

Places rank on one number only, read by the house from X at the deadline:

    score = sum over your posts of (2 x reposts + 2 x quotes + 1 x likes)

Views break exact ties only; replies move nothing. The program in this
repo scores nothing — it only hands the house the list of posts
(`POSTS.json`). The posts are the entry. This is a METRIC board, not a
judged one: there is no judge model and no hidden judge reasons to read.

## The approach

- **One post per make.fun post, up to 4.** Each of Joni's posts quotes
  a different post of make.fun's pool (@makefunai own posts with id >=
  floor 2126921423385944263, the Black Friday deal-finder results post).
  A plain repost, a post that only links make.fun's post, or a reply
  under someone else's reply is tied to nothing and is refused.
- **Each post written for the pool post it answers.** No template pasted
  under every post: one concrete hook per post, taken from what that
  make.fun post actually says (a name, a number, a specific result).
  The 4 targets, verified via FxTwitter's public read 30 Nov ~06:40 WIB:
  the deal-finder results post itself (nomind $50, kiencx $35,
  brisk-marten-17 $25 — 2126921423385944263, 1,925 views, 43 likes);
  Kolbo.AI, Zohar Vanunu, $1M ARR (2127044154693984262, 1,388 views);
  Fastlane, Gaurav Thapa & Jock Ferguson, $69K/month
  (2127104047454748981, 755 views); Suika Watermelon Game, Anul Agarwal,
  $25K+ earned (2127164702958498053, 928 views). All four are @makefunai
  own posts — not reposts, not replies to other accounts — and all sit
  at or above the floor.
- **LESSON from the 00:00 round (round 1 rejected, entry_link): two
  drafts must NEVER tie to the same pool post.** Round 1 was refused
  because quote D quoted the same Snag pool post as quote A. Here each
  of the 4 drafts ties to a DIFFERENT pool post, checked one by one.
- **Ask for the counted engagement, in own words.** Reposts and quotes
  count double, so each post invites a quote with a take attached
  ("quote with your pick / your take") rather than only a like.
- **Every post carries make.fun (written out) and @makefunai plus one
  of the account's play codes, in its own words.** All 4 drafts are
  quotes (X: Repost, then Quote — a plain repost has no address to
  hand in). Each draft uses a DIFFERENT play code (codes 0–3 fetched
  via the API this run).
- **All posts from @ci3hu1, public, posted by Joni himself** (Muse does
  not touch his X account since 20 Nov 2026), at/after 30 Nov 2026
  06:00 WIB and before entries close 1 Dec 2026 11:00 WIB. Posts stay
  up and the account stays public until the results are out — a post
  gone at the deadline's reading adds 0.
- **No bought, botted or self-made engagement.** Never repost, quote or
  like our own posts from our own or coordinated accounts — that
  disqualifies the entry outright. Engagement must be organic.

## What this repo does

- `main.ts` (Node 22, stdlib only): validates `POSTS.json` (1–4 real
  X post addresses) and copies it byte-for-byte to the grader's output
  location, mode 0644. It computes no score.
- `POSTS.json`: the list of Joni's post addresses. Stand-in until he
  posts; replaced with the real addresses (copy-link from each post)
  before submit.
- `DRAFTS.md`: the 4 quote texts with their target pool posts, each
  length-verified at ≤280 characters (X-weighted).
- `tests/`: `node --test` suite for the copy + validation behaviour.

## Status

- v1 skeleton built 30 Nov 2026 ~06:50 WIB (this run, fresh session
  after the 23:00 UTC opening). Kit check and submit are NOT done: they
  wait for Joni to post the drafted quotes from @ci3hu1 and hand back
  the post links, then POSTS.json is filled in, the bundle is made, the
  kit check is run, and the exact entry is presented for his 'Setuju'
  before any submit.
- Quota: entry fee null (free); quota state to be re-checked by the
  top-level agent at submit time.
