---
name: creating-artifacts
description: 'Creates documents, inline visuals, and portable HTML artifacts. Use for plans, proposals, reports, notes, and checklists people will review or keep. Use when asked to chart, plot, graph, visualize, diagram, build a dashboard, explain a race or where time goes, show a calculation, sketch a layout, mock up a UI, prototype a flow, or compare designs. Covers interactive explainers, tutorials, small sites with navigation, landing pages, canvas animations, simulations, and small games. Use for slides, presentations, pitches, keynotes, and turning a document or findings into a deck.'
metadata:
  web-ui-only: true
---

# Creating Artifacts

An artifact is content attached to a thread that people can open and share. Choose the `artifact` tool’s `kind` by how people will use it. The tool description covers publishing, revisions, edits, comments, folders, and embeds.

## Choose the kind

- Use a document (`kind: "document"`) for prose people read, edit, or comment on in place. Write it as Markdown.
- Only when the `artifact` tool offers `kind: "pages"`, use it for a presentation, dashboard, collection of many items, set of decisions with buttons, site with navigation, interactive lesson, multi-screen prototype, game, landing page, illustrated report people only read, or other experience that needs the full pane. Build one standalone HTML file that also works offline outside Amp. If `pages` is absent, use the existing document or visual workflow instead, such as a slide outline in a document or an inline dashboard in a visual.
- Use a visual (`kind: "visual"`) for one self-contained HTML view shown inline in a reply or document. One picture, one animated or stepped diagram, or one matrix with sliders is a visual; several screens, exercises, or buttons that send answers make it `pages`:
  - Data: a trend over time, a ranking, a distribution, or a comparison across more than about six values.
  - Systems: any diagram, such as an architecture, flowchart, sequence, state machine, timeline, race between callers, tree, or commit graph, including small static ones.
  - Derivations: how a number is computed, with inputs the reader can change.
  - Design: a quick UI experiment, such as a component or screen mockup, an interaction prototype, a layout wireframe, or two or three design directions side by side.
- A document that needs a picture is a document with visuals embedded in it. Publish each visual on its own and put its image line in the document where the prose refers to it. Do not build one large visual that carries the prose.
- A short answer, a short list, a table of a few rows, or one or two numbers stays in your reply as Markdown. A code change summary shows the diff, not a visual.

## Rules for every artifact

- Write the takeaway first. Before writing anything else, write the one sentence the reader should take away: the answer, the recommendation, or the claim. It opens a document and is the heading of a visual.
- Ground every claim in something you read, ran, or computed, and name it: the file, the command, the query, the source. For a reader who is not an engineer, name the source in plain words, such as "the export code", and leave file paths and commands out. Compute every number you state from the data the artifact contains. Label what you could not verify as an assumption.
- Use real content: real names, file paths, numbers, error messages, and copy. Never use lorem ipsum or invented figures; when a mockup or calculator needs sample data, mark it as an example.
- Name the artifact like a product, not a caption. Its `title` is its name in the thread's artifact list and on its page: a short noun phrase, usually two to four words, specific enough to pick it out among the thread's other artifacts, such as "Checkout timeout investigation" or "Deep mode growth". Use the name the user already has for the thing. Do not use a bare category such as "Report" or "Diagram", and do not append an explanation after a dash or colon; the takeaway goes inside the artifact. Keep the title the same across revisions.
- Make it complete at rest. The first screen, before any scrolling or clicking, shows the point: a document's summary, a visual's default state. Screenshots, phones, and skimming readers see only that. A lesson that asks for a guess first opens on its question instead.
- Make structure carry information. Numbering, headings, chips, and labels must say something true about the content. Number only a real sequence, and give a heading only to a real section.
- Revise in place. After feedback, and while the work an artifact describes goes on, publish the same artifact again so its link always shows the current state. Rewrite every part a change affects: never add a correction, an update note about the artifact itself, or a section that contradicts an earlier one. Only a log or meeting notes add dated entries, because the entries are their content. Publish a new artifact only when the reader should keep the earlier version.
- Do not restate the artifact in your reply. An embedded visual is seen in place; write only what it does not say.

## How to build one

- For `pages`, read `reference/pages.md` first: it has the base styles, the rules for every page, Amp's controls (send buttons, reply box, Ship, Changes) and how to check and publish. Then read the file for the job the reader has. When a page has two jobs, lead with the first and link to a second screen for the other.
  - `reference/decisions.md` for choosing or approving, with buttons that send the answer. Example: `examples/decisions.html`.
  - `reference/dashboards.md` for checking on numbers over time. Example: `examples/dashboard.html`.
  - `reference/slides.md` for a presentation. Example: `examples/slides.html`.
  - `reference/lessons.md` for teaching a concept.
  - `reference/prototypes.md` for clicking through a product flow.
  - `reference/collections.md` for many items, to browse or to look one up in: a list, catalog, gallery, roundup, directory, or set of examples, ideas or findings. Example: `examples/collection.html`.
  - `reference/reports.md` for a long read that makes an argument.
  - `reference/landing-pages.md` for presenting a product or event to strangers.
  - `reference/games.md` for a game or simulation that fills the pane.
  - When anything moves beyond a button press, also read `reference/animation.md`.
  - When none of these fits, such as a page around one diagram, `reference/pages.md` is enough.
  - When the page contains a chart or diagram, also read `reference/charts.md` or `reference/diagrams.md`. They, and `reference/ui-explorations.md`, are written for inline visuals: use their advice on choosing, labeling and comparing, and ignore their Amp tokens, `ui` kit and type sizes.
- For a document, read `reference/documents.md`, then the closest example document in `examples/` it lists.
- For a visual, read `reference/views.md` first: it covers the frame the page renders in, Amp's color tokens, the view kit, and the house style. Then read the reference for the kind of visual:
  - `reference/charts.md` for charts, distributions, calculations, comparison and decision matrices, tables, and dashboards.
  - `reference/diagrams.md` for architecture diagrams, flowcharts, sequence diagrams, state machines, timelines, race timelines, trees, commit graphs, and step-through explainers. In an architecture diagram, flowchart, sequence diagram, or state machine, draw each part as a box or lane and each call, message, or transition as an SVG line with an arrowhead, so the reader can trace the flow. Words or chips joined by → characters are a list, not a diagram.
  - `reference/ui-explorations.md` for mockups, prototypes, design options, interactive experiments, and wireframes.
- Start a visual from the closest example in `examples/`. Each is a complete view that follows these references; reuse its structure and code, and replace its placeholder subject and data with yours.
  - `indexed-lines.html`: a line chart whose title states a multiple, plotted against each series' own baseline.
  - `highlighted-bars.html`: a ranking with one highlighted bar, a gray tail row, and shares at the bar ends.
  - `cumulative-share.html`: a hand-drawn distribution (cumulative share on a log axis) with a pointer and keyboard readout.
  - `calculation.html`: a derivation ledger, one term per row, with inputs to change, a computed title, and the marginal cost.
  - `decision-matrix.html`: a weighted decision with sliders, a title computed from state, and the smallest change that flips the pick.
  - `design-options.html`: a UI exploration with today's behavior as a baseline, three directions, a stress condition, and working actions.
  - `flowchart.html`: a flowchart or state diagram that colors the path the title is about and reflows from a row to a column on phones.
  - `sequence.html`: a sequence diagram with a synced ledger of who holds what after each step.
  - `race-timeline.html`: a timeline of two concurrent callers on one time axis, with the moment the race breaks marked and the fix behind a switch.
  - `tree.html`: a file tree as an indented outline that opens only the path to the files the title names, with WAI-ARIA tree keys.
