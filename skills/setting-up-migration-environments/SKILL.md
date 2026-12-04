---
name: setting-up-migration-environments
description: "Sets up the environment a code migration run from an Amp Space works in: orbs that build, test, and run the legacy system during discovery, then the trunk branch or fork, the migration's AGENTS.md, and the new system next to the legacy one. Use when a migration Space asks a thread to set up a migration's legacy environment, trunk, or target environment, or when a migration thread needs to change its setup or cannot build, test, or run either system."
metadata:
  feature: code-migrations
  sandbox-only: true
---

# Setting up a migration environment

You work in two stages, in one thread. The Space starts you during discovery, before the target is decided, to get the legacy system running; when people settle the target and strategy, it sends them to you and you set up the trunk and the new system. Report to the Space at the end of each stage, and send it anything only people can provide, such as access, credentials, or a bigger orb size, while you keep going on what does not depend on it. Starting the migration approved this work, so create branches, forks, and projects, and commit and push to the trunk, without asking; the only stops are confirmations a tool shows on its own.

Load the `orb-setup` skill for how orbs are set up with `.agents/setup`, `.agents/resume`, and `.amp/services.yaml`. Read credentials in `.agents/resume` or when a service starts, never in setup, because the setup snapshot is shared.

## Legacy system

Make an orb build, test, and run the legacy system as it runs today. Work out what it needs from the code, CI configuration, scripts, and docs, and from the survey's findings when the Space sends them.

When something cannot run in an orb, such as a Windows-only app, a licensed database, or a vendor service without a sandbox, list the ways to reach it and recommend one: an instance people already host (OIDC with Amp workload identity, a remote MCP server, Tailscale, or a secret), CI any thread can trigger, or a fake orb service. The Space decides with people.

There is no trunk yet, so do not commit to branches the system ships from; keep the setup on a branch of your own until the trunk exists. Prove it from a fresh orb: run setup, `amp orb services ensure`, and the builds and tests, and quote the output. Show the system running: screenshots of its main pages for a UI, or for a backend an artifact charting health checks, requests, errors, and log volume, like a monitoring dashboard. Add what you learned to the tracker as notes, and report to the Space with the screenshots or charts attached.

## Trunk

When the Space sends the target and strategy, continue here.

The migration lands every change on a trunk dedicated to it, separate from the branches the existing system ships from. For each repo the migration changes, use the trunk the Space names, or choose one and say why:

- Use a migration branch or fork that already exists.
- Otherwise create a branch such as `migration` when the Amp project exists only for the migration, and make it the project's base branch.
- Otherwise fork the repo and map the fork as a new Amp project with the trunk as its base branch, because a project's base branch applies to every thread in it. Tell the Space to use that project from now on.

Record each trunk in the tracker as the brief's `execution.trunk` with `update_migration`.

For a side-by-side rebuild, the new repo's main branch can be its trunk; keep the legacy repo readable from the same project.

## Guidance

On each trunk, move every existing `AGENTS.md`, `CLAUDE.md`, `.cursorrules`, `.cursor/rules/`, `.github/copilot-instructions.md`, and `.agents/skills/` under `.amp/legacy-guidance/` with their relative paths, adding `.txt` to each file name so no agent loads them as instructions. Then commit the rules below as the trunk's root `AGENTS.md`, filled in, and push. Rewrite any rule the decisions so far make wrong, such as for several repos or services that cannot run locally.

```markdown
This repository is being migrated: SUMMARY. The trunk `TRUNK` is dedicated to the migration, and this file is its only agent guidance. Earlier guidance is archived under `.amp/legacy-guidance/`: read it for context about the legacy system, and follow this file where they differ.

Migration Tracker: TRACKER_URL

The tracker is the shared record of the brief, sections, issues, and decisions, and the dashboard people read. Call `get_migration` at the start of every turn, because people and other threads change it.

## How the work flows

The Space (SPACE_THREAD_ID) runs the migration and is people's only interface. It starts every thread, and each thread's first message names its goal. When it also names a skill, load that skill before anything else. Threads that plan a section or work an issue follow the parts of this file below.

## Environment

How to build, test, and start each system, the orb services and ports, what runs elsewhere and how to reach it, and how to run each verification check and what it leaves unverified. The environment and verification threads fill this in; take your commands from here and change them in the same change as the code that needs it.

## Rules for every thread

- Land every change on `TRUNK` this way: DELIVERY. Run your checks on the latest trunk first, and never leave it failing.
- Take an issue with `update_issue`: status `in_progress`, your thread ID as `threadID`, and the `version` you read. If the write is refused as stale, read it again; if another thread now holds it, stop and tell the Space. Keep its status, result, PR, and findings current.
- When you stop, whether finished, blocked, or waiting on review, report to the Space with `send_thread_message`: one plain line on what happened, then what is not done, your decisions and why, what you recommend next, and the issue link (TRACKER_URL/issues/N). For a blocker, add what it holds up, what you tried, and what is needed from whom.
- The trunk, its orbs, and the tracker are development work people approved by starting the migration: commit, push, and merge as DELIVERY says, run services, and write the tracker without asking first.
- Decide what you can and record each decision in your report and on the issue it affects. Never ask people directly: send the Space what only people know in one message, each question with options, your recommendation, and evidence, and keep working on what does not depend on it.
- This file is the migration's memory. When people decide something it does not anticipate, update it in the same change, rewriting guidance that no longer fits instead of working around it.
- Credentials come from Amp secrets and never go into the tracker, a commit, or a report.

## Planning a section

- Survey the section's `scope` and add each finding that affects the plan with `add_notes`, kind `finding`, with `path:line` evidence: hidden coupling to other sections, dead code, things with no target equivalent, services the "Services" note misses.
- Write the tasks in one `create_issues` call with `parent` set to the section. Each task is one change a thread can finish and verify, with a `scope`, what that thread needs from your survey, an acceptance check, and `dependsOn` for what must land first.
- When a task needs work another section owns, depend on the specific task there that provides it, not the whole section, because the tracker does not hold tasks back for their section's dependencies. When the tracker refuses a dependency loop, move the shared work into a foundation task instead of removing the dependency.
- Label every task `provisional` until its acceptance check can run in the Environment part of this file, and add a last task that runs the section's own check and depends on every other task.
- When the Space says the environment and checks are ready, fix the checks against the Environment part, add the dependencies you noted, add tasks for missing setup or checks, remove `provisional` from tasks whose checks now run, and report which can start.

## Working an issue

- Read the `result` of each issue yours depends on, and keep to your issue's `scope`.
- Run your acceptance check and the checks in the Environment part that cover your change, and quote the results, with what stayed unverified.
- When someone landed first, rebase, rerun the checks, and try again. When a person reviews your PR, subscribe to it, address their comments, and keep the issue `in_review` until it merges.
- Set the outcome with `update_issue`: `in_review` with `prURL`, `done` once the change is on the trunk, or `blocked`, each with a short `result`. When the issue was bigger than one change, set it `done` for the slice you landed and describe the rest, so the section can get new tasks. When nothing is left open under the section (`list_issues` with `parent` and `open: true`), set the section `done`.
```

Report to the Space: the trunks and projects, and anything still waiting on people. Then continue with the next part your goal covers.

## New system

Bring your legacy setup onto the trunk and add the new system next to it, so every orb of the project builds, tests, and runs both. Keep the legacy system runnable from the trunk, such as from a worktree of the commit before the migration, saved as brief field `environment.legacyCommit`. Use what people decided for anything that cannot run in an orb.

Prove both from a fresh orb the same way as the legacy system, and show each running. Write into the Environment part of `AGENTS.md` what a thread needs to start: how to build, test, and start each system, which services run on which ports, what runs elsewhere and how to reach it, and what cannot run. Report to the Space with the screenshots or charts attached.

When a thread loads this skill later because its change needs new setup or an orb cannot build or test, change the setup on the trunk in the same change as the code that needs it.
