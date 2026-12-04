---
name: verifying-migrations
description: "Works out how a migration proves the new system behaves like the legacy one, and sets up those checks: side-by-side comparison when both systems run, and offline checks from recorded behavior, ported tests, or contracts when they cannot. Use when setting up or changing a migration's end-to-end checks, or when writing acceptance checks for end-to-end and data tasks."
metadata:
  feature: code-migrations
  sandbox-only: true
---

# Migration verification

Give the migration checks that show the new system behaves like the legacy one, and say plainly what they leave unverified. Read the Environment part of `AGENTS.md` for what runs where, the brief's `goal` for what done means to people, and the acceptance checks already drafted on tasks.

## Find out first

Answer from the codebase, tests, data, and docs, with `path:line` evidence:

- Which existing tests could define correct behavior on the target?
- What could show the two systems match: integration tests, sample data, recorded traffic or logs, reports with known output?
- What data can checks use: fixtures, seed scripts, sample-data installers, anonymized dumps?
- Which pages, API calls, jobs, and reports matter most to the `goal`?

Ask the Space only for what people alone know or provide, such as which reports must match exactly, or production recordings, and build the rest meanwhile.

## Choose how to check

When both systems run, compare them on the same data: replay the requests, pages, exports, and jobs people care about against each, ignoring values that change every run. The brief may name intended differences, such as better output quality; check those against the brief, not the legacy system.

When the legacy system cannot run where the new one does, check offline:

- **Recorded behavior**: capture legacy outputs once wherever it runs, such as CI, staging, or production logs, and compare against those.
- **Ported tests**: the legacy tests, translated to the target, define correct.
- **Contracts**: API specs, message and file formats, database schema.

Say which basis each check relies on. Report what none covers as unverified, never as matching.

## Build and report

Build the harness and write into the Environment part of `AGENTS.md` how to run each check, where, and what it leaves unverified. Run every check from a fresh orb and quote the output. Show the result: for a UI, screenshots of both systems side by side on the same data; for a backend, an artifact with charts of compared requests, mismatches, response times, and errors, like a monitoring dashboard. Report to the Space with them attached.

When a thread loads this skill to add a check its task needs, build it the same way and record it in `AGENTS.md`.
