# Documents

A document is rich text that people read, edit, and comment on from the thread page. You write it as Markdown with the `artifact` tool; the tool's description lists the syntax, including Amp's checklists, mentions, and chips.

Most readers read the opening, scan the headings, and read the detail only where they disagree or must act. Write for that reader.

## Shape

- Open with the point in one or two sentences that stand alone: the takeaway (the answer, the recommendation, or the current state) and what you need from the reader, such as a decision, a review, or nothing. Follow with a nut graf: one short paragraph that says why this matters now and gives the context the rest depends on. A reader who stops there knows enough to act.
- Pitch it at its reader. An engineer can follow code, file names, and system diagrams. Anyone else, such as finance, sales, design, or a customer, gets no code, file paths, or engineering terms, only pictures of what they see or do, and about one screen; an engineer rarely reads more than two.
- Add headings only for navigation. A document that fits on one screen needs none. In a longer one, put a heading where the subject changes and a reader would jump to it. Never add a heading as a label for a part, such as "Steps", "Risks", "Alternatives", or "Background"; a sentence introduces those.
- Write headings that state the takeaway of their section, such as "Write to both stores first, then switch reads", not its topic, such as "Migration strategy".
- Put one idea in each paragraph, carry the point in its first sentence, and keep it to two to four sentences. Use a list only when the content is list shaped, and never start bullets with bold labels.
- Choose the form by the content: a numbered list for a sequence, a checklist for steps someone will tick off, a table to compare several things on the same attributes, a code block for code, commands, and exact text, and an embedded visual for behavior, structure, and amounts.
- When a document holds many items, open with what the set shows, discuss the few that matter most, and give the rest one line each under group headings. Keep a table cell to a few words; a paragraph belongs below the table or in a linked artifact.
- Use the same word for the same thing throughout. In a document for engineers, put file paths, commands, and identifiers in code formatting.
- Size the document to its content. A short document is a few paragraphs. Leave out a part with nothing to say instead of filling it.

An opening that a reader can act on, and one they cannot:

```markdown
Before:

## Background

The webhook system was introduced in 2023 to notify customers of order events. This document investigates the delays reported on March 3 and explores possible solutions.

After:

One slow customer endpoint delays every webhook on its worker, because a stalled request holds its delivery slot for the full 30-second timeout and then retries at once. Giving each endpoint its own queue fixes this. I recommend shipping it this week and need a review of the change below.
```

## Examples

Before writing a document, read the closest example in `examples/`. Each is a complete document that follows this reference. Copy its shape and the way its paragraphs carry the point, never its subject, numbers, or sentences.

- `investigation.md`: an investigation for engineers, with the cause first, two headings that state findings, one embedded visual, and what is not confirmed in a sentence.
- `for-non-engineers.md`: the same incident for a support team, with no code or system terms and no headings, in four short paragraphs.
- `plan.md`: a one-screen plan with no headings that asks for one decision with a default, and a checklist only for the steps.

## What goes in

These rules hold for plans, proposals, investigations, reviews, comparisons, and status pages: documents a reader acts on.

- Give one answer. State one conclusion or recommend one option, and give each option you rejected a sentence with the specific reason it lost.
- Ask only what the reader must decide: questions whose answer changes what happens next and that neither the code nor the request settles. Give each question its options, your recommendation, and the default you will use without an answer. Decide everything else yourself and state the choice.
- Name each assumption that may be false and the earliest sign that it is, in the paragraph it affects.
- Say what the document leaves out when a reader could assume it is covered.

## Pictures

When a section explains a mechanism, a change, or a set of numbers the reader would otherwise assemble from prose, draw it as a visual and embed its image line where the prose refers to it. A change gets a before and after diagram; a comparison of designs draws what differs between them; a trend or ranking gets a chart. If a sentence says it faster, write the sentence. Each visual follows `reference/views.md` and makes one point; the prose around it carries only what the picture cannot: the reason, the edge cases, and the risks.

Put screenshots in with their file:// URL, as the tool's description says.

## State the reader acts on

Use Amp's interactive Markdown where it holds state that a reader reads or changes:

- A checklist for steps and action items. Tick items as the work completes.
- A dropdown chip for an item's status, such as `{{dropdown:Todo|*Doing:blue|Done:green}}`, one per item, so readers change it in place.
- A date or time chip for a deadline, a meeting, or an event, instead of a date written as text.
- A mention of the person who owns an item or must answer a question.

While the work a document describes goes on, update its checklists and chips so the document shows the real state.

## Comments and revisions

Comments sit on the text they quote, and rewording or deleting that text removes the comment and its replies. When a question is settled, rewrite it as the decision and its reason, such as "Use B, because it keeps one write path.", instead of keeping the question with an outcome note beside it. When you address a comment, change every part of the document the change affects, not only the quoted text.
