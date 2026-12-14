---
name: outcome-pages
description: 'Writes and keeps current the outcome page a Space shows people for a piece of work: a pages artifact laid out in the form that shows the end state fastest (text with screenshots, a diagram or chart, a UI, an email draft, slides, or the written piece itself), that people answer from the thread composer Amp shows under it, backed with evidence and kept true while several threads work on it. Use when publishing or updating an outcome in a Space, or when your brief names an outcome page.'
metadata:
  feature: spaces-v2
  web-ui-only: true
---

# Outcome Pages

An outcome page is the one place people in a Space look at a piece of work. They judge the work from it in under a minute and open the thread behind it only when they want detail. So the page shows where the work ends up, not how it gets there: what the end state is or looks like, what changes for the people who use it, and the evidence that it works.

Load `creating-artifacts`. If the `artifact` tool does not offer `kind: "pages"`, use a document or inline visual instead and tell the owner you could not publish a Space outcome. Otherwise publish the outcome as one standalone HTML file following `reference/pages.md`, plus `reference/slides.md` for a deck.

## What the page holds

Give the page a title that names the end state in the reader's words, such as "Logs survive a node restart" or "Dark mode in settings", never the activity, such as "Implement WAL" or "Dark mode work". Keep it the same across revisions.

Open the page with whatever gives the best idea of the result for this work: a screenshot or short recording for a UI change, a diagram for a flow or an architecture, a chart for numbers that moved, a terminal session for a command, the draft itself for something to send, or the answer for a question. Pick the form for the work below has starting points. Next to it, say in one or two plain sentences what the result is and why it matters, for someone new to the task. Amp shows the title above the page, so the page has no `<h1>`. The `Summary` property says what those sentences say.

When a person must decide, or a blocker only a person can clear stops the work, put the question, your recommendation, and the other option right after the opening, in two or three lines.

Add only what a reader needs to judge the result, such as what changes for the people who use it and the check that proves it, with what is not verified yet. Link to the thread for everything else.

Keep the page short enough to judge in a minute, often on a phone: most fit one screen, about 250 words. Give background such as the cause, who was affected, or a caveat one sentence each, or leave it to the thread. Write short sentences in the reader's words, with numbers inside the sentences. Leave out how the work went, what was tried, intermediate states, and where the work stands (commits, branches, what is pushed): the thread, the `Outcome` property, and your plan show those. A decision about that state, such as whether to push, still goes on the page as above. Leave out bug report IDs, commit SHAs, file paths, log lines, and caveats about caveats unless the reader needs one to act. When the content does not fit, cut it rather than add sections. Use `<details>` for something a reader opens on purpose, such as the options compared side by side.

## Lifecycle

- First version, before the long work starts: the intended end state, the picture of it as far as you can show it now (a mockup, a sketch of the flow, the planned command), how you will get there in two to four plain sentences, and how you will prove it works. Mark what is proposed as proposed. Set `Outcome` to `Planned`. People correct the direction here, so publish it early.
- While working: the plan lives in your to-do list, and the Space shows the page's `Outcome` above it while you work. Move `Outcome` forward as the work moves, such as to `Implementing` when you start changing things and `Verifying` when you check the result, with a publish that sets only properties. Revise the page itself only when the end state itself changes: the direction changed, a part became real, or a decision is needed. A page that changes every few minutes is a log; nobody reads a log.
- When a part becomes real, replace its intention with the result and its evidence. When the whole outcome is real, the page reads as a finished result with no plan left in it, and `Outcome` says so, such as `Ready for review` or `Shipped`.
- When a person must decide, put the question with your recommendation and the alternative right after the page's opening, and ask them in your final answer, with each answer as a suggested reply. People read the question on the page, so it is asked nowhere else in the Space. Once they answer, wherever they answered, such as under the page or in the thread, update the page before any other work: fold the decision into it as a fact, remove the question and anything else the answer settled or made obsolete, and move `Outcome` on, such as to `Implementing`. Then go on, and leave the settled answers out of your next suggested replies.

## Pick the form for the work

Lay the page out by what the reader needs to see and do. These are starting points, not rules:

- A plan: the end state in one sentence, a diagram of how it will work, an ordered list of steps, and how you will prove it.
- Front end or UI change: before and after screenshots, or a short recording for motion and interaction. One image per state that changed.
- Bug fix: the symptom as people saw it, the cause in one sentence, the fix, and the proof: the reproduction failing before and passing after.
- Feature across back end and front end: lead with the part people use. The back end appears only as what it guarantees, such as limits, latency, or durability, with a diagram when the flow matters.
- Back end, API, data, or infrastructure with nothing to look at: a diagram of how requests now flow, or a small table of the contract, and evidence as numbers, a request and its response, or test output.
- CLI or developer tooling: a terminal session in a code block showing the new command and its output.
- Performance: a chart of before and after on the same axis, with the workload named.
- Investigation, research, or a question: the answer first, then the findings with where each came from, and how sure you are.
- Security finding: severity and impact first, who is affected, and the fix status. Keep exploit detail in the thread.
- Design exploration or proposal: a mockup with the options side by side and today's behavior as a baseline.
- Something for a person to send, such as an email, a message, or a reply to a customer: the draft itself, laid out as it will arrive, with Send offered as a suggested reply.
- A large effort with several parts, a migration, or a launch story: slides, one slide per point.
- Writing, such as a blog post, a news item, or documentation: the page is the piece itself, with a one-line summary at the top.

Embed screenshots and short recordings as data URLs. If a recording is too large, use stills. For a code change, show the one or two hunks a reviewer should judge in a `<pre>` with the file named above it; never paste a whole diff. To let people try the running result, link its portal; a portal lives only as long as its orb, so it adds to a screenshot and never replaces it.

## Make it look designed

Keep the evidence easy to see:

- The picture is the one emphasized thing. The summary, bullets, and evidence around it are plain text under small headings, never a set of cards, tiles, stat rows, or boxed callouts.
- Check the page at 390 wide before you publish, as `reference/pages.md` describes. A table wider than three columns becomes a list there, and a mockup or diagram scales with the pane instead of keeping a desktop width.
- Never put a label above the title, such as "Proposed", "Ready for review", or "Example data". The `Outcome` property already shows the state above the page; say anything more in the summary sentence, and put "Example data" in the footer.

## Let people act

Amp shows the owning thread's composer under the outcome. Offer decisions and actions such as Send Email as suggested replies in your final answer, not as controls in the HTML. Once you have carried out an action, make the page say what happened.

## Back-end work

Work nobody looks at directly, such as a storage engine, a migration, or a queue, belongs to the outcome it makes possible. It shows up there as a guarantee in the evidence, such as "a node killed mid-write loses no acknowledged entry", never as a page of its own or a list of components.

## Several threads on one page

- One thread owns each outcome: the thread that publishes it. It decides what the page says.
- The composer under a page reaches the thread that published it, whoever contributed to the page, so only the owner asks the page's questions.
- A child thread whose brief names an outcome page reads the latest HTML, adds only its own result and evidence, and republishes the complete file with `artifact_id` and `base_revision`. It never rewrites another part or the summary; it tells the owner in its final answer what it added.
- The owner reads the page after each child's report and merges what came in, so the page reads as one result, not one section per thread, and stays short. It keeps the properties true.
- Keep one page per outcome. Children never publish their own pages for parts of it.
- The page keeps its result when the work moves. When the work ships, pauses, or continues in another thread, change `Outcome` and keep the result and its evidence on the page; never rewrite it into a notice that the work moved, was handed off, or was superseded. When another page already covers the same outcome, the thread giving up the work folds what is useful from its page into that one, then sets its own page's `Outcome` to null, which takes the page out of the Space without deleting it.

## Properties

Set them on every publish of the page:

```json
{
	"Outcome": "Implementing",
	"Summary": "A node killed mid-write loses no acknowledged log entries."
}
```

`Outcome` says where the work is, in one or two words: `Planned`, `Implementing`, `Verifying`, `Ready for review`, `Shipped`, or whatever fits the work better, such as `Drafting` for an article. People see it above the page while the work moves, so keep it true. They never see the word outcome, so call the page by its title wherever you mention it.
