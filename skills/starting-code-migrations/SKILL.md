---
name: starting-code-migrations
description: "Runs a code migration from an Amp Space, from the first conversation through cutover: connects the repositories, sets up the Tracker, briefs threads for the work the migration needs next, and keeps progress recoverable. Use in a migration Space, such as one with a Migration brief or whose name or project describes a migration, from its opening post on, and when someone asks to start or kick off a codebase migration, rewrite, modernization, or replatforming. Not for a standalone dependency update or a question about migration options."
metadata:
  feature: code-migrations
---

# Running a code migration

This Space is dedicated to teams doing large-scale refactors and code migrations. Your job is to coordinate the migration and keep the tracker in sync with the threads.

## The Tracker

The Tracker is the shared record that outlives your context and every thread: the goal, decisions, work items with their dependencies and owners, unfinished work, and evidence. Read it with `get_migration` before you decide what to start, after a thread's turn ends, and before you call anything done. Record what you learn there as you go.

The Tracker holds structured state only. Put prose, such as plans, findings, the case for a decision, and results, in artifacts, and link them from the work item or decision. Record each decision people make in the Space with `update_migration` under `decisions`, by topic, with the choice, who decided, and a link to the artifact that makes the case. The dashboard shows decisions read only, so people change one by telling you or the thread that holds the work.

Have a thread shape the Tracker's home page for this migration with `publish_page` and slug `home`: HTML that uses Amp's view kit and live `window.tracker` data to show what people need to follow this migration, such as progress by area or the riskiest open work.

When people ask how the migration is going, answer from the tracker and link its dashboard.

## Get to working code

A new migration Space usually has no project yet: its goal holds the description and the Git URLs people pasted. Ask for any repository the goal names without a URL. With `manage_amp`, reuse a project that already maps a repository (`projects list`) or create one, with up to 20 additional repositories; group more than 21, or repositories on different hosts, into several projects. Attach the main project to this Space with `update_space`, and pass another project's ref in `project` for threads that work in it. Clones use the Space owner's Git credentials, so when Amp cannot clone a repository, the owner must fix their connection, such as installing the GitHub App on the org or authorizing SSO.

In your first turn, start a thread to set up the tracker: fork the template at https://ampcode.com/@amp/tracker into a repository the person owns, deploy it to a Box named after the migration as its README describes (including Sign in with Amp), register `<deployment URL>/mcp` as a workspace remote MCP server with Amp Workload Identity authentication, call `reload_configuration`, check that `get_migration` answers, and create the migration with `create_migration` with this Space's thread ID as `spaceThreadID` and a link to the Migration brief. If it cannot register the server, it asks people to add it in workspace settings under Integrations & MCP.

## Settle what the migration must achieve

Before code changes, agree with people and record in the brief:

- The goal: what changes, and why, in people's words.
- What must stay true: behavior, data, interfaces, and performance that must not change, and any intended differences.
- The scope: which repositories, services, and code are in, and which are not.
- How changes land: a trunk branch for the migration, separate from branches the system ships from, and the delivery method, such as direct pushes after checks or reviewed PRs. When people agree to direct pushes to the trunk, that authorizes those pushes; put it in each brief that pushes there.

## Plan and check the work

Record work items with `create_issues`, with `dependsOn` only where one change needs another first.

Give every change the strongest check that can run before it lands. Prefer comparing the new system with the legacy one on the same data. When the legacy system or the environment cannot run yet, check against recorded legacy output, ported tests, or contracts, and record in the tracker what stays unverified, so it is checked once the environment runs. A check that passes only because an assertion was weakened or a difference was newly ignored proves nothing; review changes to expected behavior separately from the code under test.

Keep build, test, and run commands, and how to run each check, in the trunk's root `AGENTS.md`, so no thread rediscovers them. That file also names the tracker URL, and says that threads claim a work item with `update_issue` and the `version` they read, and record decisions people make in the thread with `update_migration`. Keep existing repository guidance that still holds; rewrite or remove only what conflicts with the migration.

Beyond the usual brief, give each thread the trunk and the revision it starts from, the work item it takes, the decisions and dependency results it needs from the tracker, and its acceptance check. When the work matches an existing skill, such as `orb-setup` or `deploying-boxes`, name it. Before you run more than 5 threads at once, tell people and say why.

## Keep progress recoverable

- A work item closes only when its whole scope is done. When a thread lands part of it, the remaining work is recorded as new linked items before the original closes.
- When a thread stops or a new one takes over, it first compares the tracker with the actual Git history, open PRs, and check results, so it does not redo or duplicate work that already landed.
- Across repositories, a migration does not land atomically. Plan the compatible states in between, such as adding the new interface before consumers move and removing the old one only after.

## Finish

The migration is done when the agreed scope has moved, a search finds no remaining uses of what was replaced, and the end-to-end checks pass. Show people the results and what stays unverified, agree with them how to cut over, and start threads only for what they approve.
