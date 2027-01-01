# AGENTS.md

Guidance for agents working on AllyWorld. `CLAUDE.md` is a byte-identical copy;
change both in the same commit.

## Product

The public home of the AllyWorld apps: what each one is, support, and privacy.
A dependency-free static site. Most visitors, and the owner, see it on a phone.

- `site_content.py`: every app's text, FAQ and privacy facts.
- `scripts/build.py`: page templates. Writes the root-level HTML and `dist/`.
- `assets/site.css`: the design. `assets/brand/`: the logo and its icons.
- `docs/app-content-sources.md`: where each claim and picture came from.

Edit sources, never the generated HTML, and commit the rebuilt HTML with them.

## Phone first

- Design and look at 390px first, then 320px, then desktop.
- Nothing scrolls sideways, the header stays on one row, and links are easy to tap.
- Pictures are sized for a phone: an app icon is at most 800px and about 200 KB.
- The owner's review is opening the site on their iPhone, so every finished change
  goes there with `scripts/phone_preview.sh`, without asking.

## Brand

- The logo is the one the games open with: white "Ally", ink "World", the two l's
  are friends who share a smile. It stands only on its yellow (`--sun`, `#fdd903`).
- `scripts/brand_art.py` redraws every brand image from AllyStation's logo pieces.
- Game icons come from the sibling repos: `AlexFighters/game/assets/icon/` and
  `AllyStation/game/icon.png`.

## Content rules

- Describe only what is publicly released. Do not infer features, dates, prices or
  data practices from development plans.
- Record the source of every content or picture change in
  `docs/app-content-sources.md`.

## Workflow

One developer. A request covers all of its steps: the agent opens the pull request
and merges it, and does not wait for a review in between (owner, 2027-01-01). The
repo skills are in `.claude/skills/` (byte-identical copies in `.agents/skills/`;
`.claude` is canonical, sync the copy in the same commit, never symlink).

1. `create-issue`: a short ticket with the request in the owner's own words. Every
   piece of work has one. Status: Ready.
2. `/implement <N>`: a `codex/<N>-<slug>` branch from fresh `main`, commits as
   `[#N] <subject>` (support work `[#N] chore: ...`, likewise `fix:`/`docs:`).
   Status: In progress.
3. `scripts/phone_preview.sh`: every check, then the site on the owner's phone.
4. `/create-pr`: push and open the pull request with the evidence. Status: In review.
5. `/approve-pr`: rebase-merge, delete the branch. Status: Done.
6. Report what changed, the evidence, the phone link, and what nobody could check.

What the owner does not like on the phone is a new ticket or commit that says why;
never rewrite `main`.

Stop and ask instead of merging when:

- a check fails or could not run, or the pull request conflicts in a way the request
  does not settle;
- the change goes beyond the request, or alters a privacy statement, a price, a
  store link or support contact that the owner did not ask to change;
- the owner said to wait, or asked for a draft.

## Publishing

- Merging to `main` updates the GitHub Pages mirror, which App Store support and
  privacy links use. That is public, so `main` is never red.
- The main address, `allyworld.netlify.app`, changes only by a manual deploy of
  `dist/`, and only when the owner asks to publish.

## Checks

```bash
python3 scripts/build.py           # the pages and dist/
python3 scripts/check_site.py      # links, metadata, privacy of dist/
node scripts/check_layout.mjs      # every page at 390, 320 and 1280px; add a folder for pictures
scripts/phone_preview.sh           # all three, then the owner's private Tailscale page
```

For a change that can be seen, also look at the pictures. For skills, run
`diff -rq .claude/skills .agents/skills` and `diff -q AGENTS.md CLAUDE.md`.
Use a free loopback port for a local server and stop only your own.
