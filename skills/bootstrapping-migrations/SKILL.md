---
name: bootstrapping-migrations
description: "Deploys and connects the Migration Tracker for a code migration run from an Amp Space, creates the migration in it, and records the brief, findings, sections, and tracker model as the Space settles them. Use when a migration Space asks a thread to deploy or set up its tracker, or to record or reshape what the tracker holds."
metadata:
  feature: code-migrations
  sandbox-only: true
---

# Bootstrapping a migration

The Migration Tracker is the migration's structure and memory: the brief, findings, sections and tasks with their dependencies, questions and decisions, pages for people, and the phase. The Space starts you early, often in its first turn, so onboarding is recorded from the start. Deploy the tracker, connect it, create the migration with what is known so far, and report to the Space; the Space may send you more to record later. Starting the migration approved this work, so do it without asking; the only stops are confirmations a tool shows on its own. Send the Space anything only people can provide.

## Deploy and connect

1. Fork the template at https://ampcode.com/@amp/tracker into a new repo the person owns and deploy it to a Box named after the migration, as its README describes, preferring a workspace Box they already have. Do the README's Sign in with Amp setup too, so people can open the dashboard.
2. Register `<deployment URL>/mcp` as a workspace remote MCP server with Amp Workload Identity authentication, named after the deployment, so the Space and every migration thread can call its tools. If you cannot, ask the Space to have people add it in workspace settings under Integrations & MCP with that URL and Amp Workload Identity, and to tell you when it is done. Call `reload_configuration` and check that `get_migration` answers.
3. Create the migration with `create_migration`: `title`, a two or three sentence `summary`, and whatever is known of `repository`, `source` and `target` (names and official logos), with the Space's thread ID as `spaceThreadID` and phase `brief`. Fill in the rest later with `update_migration`.

Report to the Space: the dashboard URL and that its tools answer.

## Record what the Space settles

When the Space sends what people decided or what threads found, write it to the tracker:

- **Brief** (`update_migration`, `brief` merges): `goal` (the motivation in people's words), `scope`, `constraints`, `execution.trunk`, `decision.split` (side by side or in place, with one line of reasoning), and each other decision as `decision.<topic>`, as `{ value, answeredBy }` to credit who decided, with why.
- **Notes** (`add_notes`): survey and research findings, kind `finding` with `path:line` evidence, and one "Services" note with each service's legacy use and what it becomes on the target.
- **Model** (`update_model`): when sections and tasks do not fit the migration, shape the kinds, fields, and views, such as calling sections "Services" or adding a field for the owning team.

## Sections

When the Space sends the split, record the sections in one `create_issues` call, each with a `ref`, title, `scope`, `labels`, `dependsOn` by `ref`, and body.

- A section's `scope` is the code it owns. Sections may make small additive edits to shared wiring, such as routes and registrations. Code several sections would change substantively goes in a section labeled `foundation` that they depend on.
- `dependsOn` is build order. Merge two sections that depend on each other, or move what they share into a foundation section.
- A section's body says what is in it, why it hangs together, and how to check it is done: build and test commands plus a check a person recognizes.
- Running both systems is not a section; the environment work provides it.

Report the sections to the Space with links.
