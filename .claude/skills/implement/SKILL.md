---
name: implement
description: Implement a GitHub issue by number on a fresh feature branch, put it on the owner's phone, then open and merge its pull request without waiting. Usage - /implement ISSUE_NUMBER.
---

# Implement Issue

Take an issue from Ready to merged and on the owner's phone. The request for the
work covers every step, including the pull request and its merge (AGENTS.md,
Workflow, which also lists when to stop and ask).

## Constants

- Repo: `triad7th/AllyWorld` — Project: `18` (owner `triad7th`)
- Project ID: `PVT_kwHOALPoSc4BkDYs`
- Status field `PVTSSF_lAHOALPoSc4BkDYszhi1buM`: In progress `47fc9ee4`
- Board item lookup: `gh project item-list 18 --owner triad7th --format json --limit 200`,
  match both `content.repository` to `triad7th/AllyWorld` and
  `content.number` to the issue number; paginate if needed.

## Steps

1. **Preflight.** `git status` must be clean and on `main`; then
   `git pull origin main`. If dirty or mid-branch, STOP and report — never
   mix a ticket with unrelated work.
2. **Read the ticket.** `gh issue view <N> -R triad7th/AllyWorld`. If the
   body links spec/plan docs, read them — they are the requirements. Re-read
   root `AGENTS.md`.
3. **Branch locally.** Use `git switch -c codex/<N>-<short-slug>` from fresh
   `main`. Follow a different branch name if the user explicitly requests it.
4. **Board: In progress + assignee.** Ensure the ticket is assigned
   (`gh issue edit <N> -R triad7th/AllyWorld --add-assignee triad7th`),
   look up the board item id, then:

   ```bash
   gh project item-edit --id <ITEM_ID> --project-id PVT_kwHOALPoSc4BkDYs \
     --field-id PVTSSF_lAHOALPoSc4BkDYszhi1buM --single-select-option-id 47fc9ee4
   ```

5. **Implement with TDD**, scaled to the ticket:
   - Small (XS/S): failing test → smallest change → focused tests, directly
     in this session.
   - Large (M+ with a linked plan): follow the plan task-by-task
     (superpowers:subagent-driven-development when the plan calls for it).
6. **Verify, phone first.** Build, then run the checks in `AGENTS.md`. For
   anything that can be seen, run `node scripts/check_layout.mjs <folder>` and
   look at the 390px pictures before the desktop ones; use `pixel-verify` when
   exact differences matter. For skills-only changes, check frontmatter,
   referenced paths, copy parity, and whitespace. Never claim an unavailable,
   failed, or incomplete check passed.
7. **Commit** as work naturally splits — multiple commits per ticket is
   normal. Message format:
   - Feature work: `[#N] <imperative subject>`
   - Support work: `[#N] chore: <subject>` (likewise `fix:`, `test:`,
     `docs:`)
   - Subjects all lowercase except proper nouns (GitHub, PR, AllyWorld)
   - Include only trailers configured for the current agent/session.
     Stage files explicitly — never `git add -A`, never
     `--no-verify`. If the pre-commit hook fails: fix, re-stage, NEW commit
     (never `--amend`).
8. **Put it on the phone.** With everything committed, run
   `scripts/phone_preview.sh`. If the phone page does not answer, say so in the
   report; it does not hold up the merge.
9. **Finish without asking.** Run `/create-pr`, then `/approve-pr`. Stop before
   the merge only for the reasons listed in `AGENTS.md`.
10. **Report** what changed, the evidence, the phone link, the merged commits, and
    what nobody could check. Publishing to Netlify is a separate request.
