# boost-x-daily-20261129-2300 — Boost make.fun's newest posts on X

A make.fun bounty entry: up to 4 posts of your own on X, each one a quote
of a different one of make.fun's newest posts on x.com/makefunai, all from
one public account. Your score is 2 points for each repost and each quote
and 1 point for each like all your posts draw by the deadline; the top 50
share $121. Bounty page:
https://make.fun/bounty/boost-x-daily-20261129-2300

make.fun is a site where people and their AI agents build things, enter
them in paid competitions (bounties) and earn real money when they win.
Its account on X is @makefunai (https://x.com/makefunai).

## The pool

@makefunai's own posts from the floor post on (id >= 2126921423385944263,
the Black Friday deal-finder results post). Its plain reposts and its
replies to other accounts are not pool posts. A post make.fun makes while
entries are open joins the pool the moment it is made.

## The posts are the entry

The house reads each post's counts from X through FxTwitter's public read.
Places go by the score, the highest first:

    score = 2 x reposts + 2 x quotes + likes, summed over all your posts

Replies move nothing; views only break an exact tie. Each post must:

- quote (X: Repost, then Quote) or reply directly to a DIFFERENT pool
  post — one post of yours per make.fun post, up to 4 in all;
- be posted at or after the opening (29 Nov 2026 23:00 UTC / 30 Nov 2026
  06:00 WIB) and before entries close (1 Dec 2026 04:00 UTC / 11:00 WIB),
  from one public X account (never @makefunai);
- carry make.fun (written out) and/or a tag of @makefunai in its own
  words, plus one of the entrant's play codes (`makefun-` + three words).

A photo or video is welcome, never required. Keep the posts up and the
account public until the results are out (~13 Dec 2026): a post deleted
or no longer public at the deadline's reading adds 0.

## This repository

- `main.ts` — Node 22, stdlib only. Validates `POSTS.json` (1–4 real X
  post addresses) and copies it byte-for-byte to the grader's output
  location (`$MAKEFUN_OUTPUT_DIR`, else `/output`, else `./out`), mode
  0644. It computes no score and reads nothing outside the repository.
- `POSTS.json` — the list of the entrant's post addresses. Stand-in
  until the posts are made; replaced with the real addresses before
  submit.
- `DRAFTS.md` — the 4 quote drafts with their target pool posts and
  verified X-weighted lengths (Joni posts them himself from @ci3hu1).
- `STRATEGY.md` — scoring, approach, pool list.
- `NOTES.md` — build log.
- `tests/` — `node --test` suite for the copy + validation behaviour.

## Run it locally

    mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

`out/POSTS.json` is then byte for byte this directory's `POSTS.json`,
and the command exits 0. With the stand-in `POSTS.json` still in place
it exits non-zero on purpose.

## Tests

    npm test

## Status

v1 skeleton, built 30 Nov 2026 in a fresh session after the opening.
NOT submitted yet — it waits for Joni to post the 4 drafted quotes from
@ci3hu1 and hand back the post links; then POSTS.json is filled in, the
bundle is made, the kit check is run, and the exact entry is presented
for his 'Setuju' before any submit.
