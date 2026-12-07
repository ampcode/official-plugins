---
name: outcome-pages
description: 'Writes and keeps current the outcome page a Space shows people for a piece of work: picks the page form that shows the end state fastest (a document with screenshots, a diagram or chart, a mockup, slides, or the written piece itself), backs it with evidence, and keeps it true while several threads work on it. Use when publishing or updating an outcome in a Space, or when your brief names an outcome page.'
metadata:
  feature: spaces-v2
  web-ui-only: true
---

# Outcome Pages

An outcome page is the one place people in a Space look at a piece of work. They judge the work from it in under a minute and open the thread behind it only when they want detail. So the page shows where the work ends up, not how it gets there: what the end state is or looks like, what changes for the people who use it, and the evidence that it works.

It is an artifact like any other, published with the `artifact` tool. The `creating-artifacts` skill covers documents and visuals in general; this skill covers what makes an artifact a good outcome page.

## What every outcome page has

1. A title that names the end state in the reader's words, such as "Logs survive a node restart" or "Dark mode in settings", never the activity, such as "Implement WAL" or "Dark mode work". Keep it the same across revisions. Amp shows the title above the page, so start the content with the end state, not with a heading that repeats the title.
2. The end state in one or two plain sentences, first. This is the `Summary` property too, word for word or nearly.
3. The picture: whatever shows the end state fastest. A screenshot or recording of the changed UI, a terminal session of the new command, a chart of the numbers that moved, a diagram of how a request now flows, a mockup of the proposal. Before and after when the change is visible. Pick the two or three images that show the change best; the rest belong in the thread. Skip the picture only when the outcome is text, such as an answer or an article.
4. What changes, in three to six short bullets, in the terms of the person who uses the result: what they can now do, see, or rely on. Not files, functions, or commits.
5. The evidence, short: the check that proves it and its result, such as "a node killed mid-write loses nothing: 10,000 of 10,000 entries replayed", the test that failed before and passes now, or the numbers before and after. Say plainly what is not verified yet.
6. When a person must decide, the question at the end: the question itself, your recommendation, and the other option, in two or three lines.

Keep the page to about one screen. A link to the thread at the end is enough for everything else: the plan, the steps, the logs, the dead ends. Leave out how the work went, what was tried, intermediate states, and anything a reader needs only to repeat the work. Leave out where the work stands too, such as commits, branches, what is pushed, or which parts are still running: the `Outcome` property and your plan already show that.

## Lifecycle

- First version, before the long work starts: the intended end state, the picture of it as far as you can show it now (a mockup, a sketch of the flow, the planned command), how you will get there in two to four plain sentences, and how you will prove it works. Mark what is proposed as proposed. Set `Outcome` to `Planned`. People correct the direction here, so publish it early.
- While working: the plan lives in your to-do list, whose current step the Space shows above the page while you work. Move `Outcome` forward as the work moves, such as to `Implementing` when you start changing things and `Verifying` when you check the result, with a publish that sets only properties. Revise the page itself only when the end state itself changes: the direction changed, a part became real, or a decision is needed. A page that changes every few minutes is a log; nobody reads a log.
- When a part becomes real, replace its intention with the result and its evidence. When the whole outcome is real, the page reads as a finished result with no plan left in it, and `Outcome` says so, such as `Ready for review` or `Shipped`.
- When a person must decide, add the question with your recommendation and the alternative to the end of the page, and ask them in your final answer. People read the question on the page, so it is asked nowhere else in the Space. Once they answer, fold the decision into the page as a fact, remove the question, and go on.

## Pick the form for the work

Choose by what the reader needs to see. These are starting points, not rules:

- Front end or UI change: a document whose picture is before and after screenshots, or a short recording for motion and interaction. One image per state that changed.
- Bug fix: a document. The symptom as people saw it, the cause in one sentence, the fix, and the proof: the reproduction failing before and passing after.
- Feature across back end and front end: a document that leads with the part people use. The back end appears only as what it guarantees, such as limits, latency, or durability, with a diagram when the flow matters.
- Back end, API, data, or infrastructure with nothing to look at: a document with a diagram of how requests now flow, or a small table of the contract, and evidence as numbers, a request and its response, or test output.
- CLI or developer tooling: a document with a terminal session in a code block showing the new command and its output.
- Performance: a chart of before and after on the same axis, with the workload named.
- Investigation, research, or a question: a document with the answer first, then the findings with where each came from, and how sure you are.
- Security finding: a document with severity and impact first, who is affected, and the fix status. Keep exploit detail in the thread.
- Design exploration or proposal: a visual mockup with the options side by side and today's behavior as a baseline.
- A large effort with several parts, a migration, or a launch story: slides, one slide per point; the `creating-slides` skill covers decks.
- Writing, such as a blog post, a news item, or documentation: the document is the outcome itself, with the outcome page's sections reduced to a one-line summary at the top.

A document that needs a picture embeds a visual or a screenshot. Put screenshots in a document with their file:// URL, each image on a line of its own: an image inside a table or a sentence shows only its alt text. For a grid of images, such as before and after across several screens, make a visual. A visual cannot load files, so inline its images as data URLs.

For a code change, show the one or two hunks a reviewer should judge as a diff excerpt in the transcript's form, a code fence whose info string is `{ .diff file="src/retry.ts" }`, with `// @annotation` notes; the page renders it as the transcript does, with the file named above it. Never paste a whole diff. To let people try the running result, link its portal with `[label](url "amp-portal")`, or embed the live page with `![label](url "amp-portal")`. A portal lives only as long as its orb, so it adds to a screenshot and never replaces it.

## Back-end work

Work nobody looks at directly, such as a storage engine, a migration, or a queue, belongs to the outcome it makes possible. It shows up there as a guarantee in the evidence, such as "a node killed mid-write loses no acknowledged entry", never as a page of its own or a list of components.

## Several threads on one page

- One thread owns each outcome: the thread that publishes it. It decides what the page says.
- A child thread whose brief names an outcome page adds only its own part, a few lines of result and evidence in the reader's terms, such as the screenshot or the check for the piece it built, with the `artifact` tool's `edits`, after reading the page for its current revision. It never rewrites another part or the summary; it tells the owner in its final answer what it added.
- The owner reads the page after each child's report and merges what came in, so the page reads as one result, not one section per thread, and stays about one screen. It keeps the properties true.
- Keep one page per outcome. Children never publish their own pages for parts of it.

## Properties

Set them on every publish of the page:

```json
{
	"Outcome": "Implementing",
	"Summary": "A node killed mid-write loses no acknowledged log entries."
}
```

`Outcome` says where the work is, in one or two words: `Planned`, `Implementing`, `Verifying`, `Ready for review`, `Shipped`, or whatever fits the work better, such as `Drafting` for an article. People see it above the page while the work moves, so keep it true. They never see the word outcome, so call the page by its title wherever you mention it.
