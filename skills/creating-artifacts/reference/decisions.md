# Decision pages

The reader wants to answer and move on, often on a phone. Start from `examples/decisions.html`.

## Choose what to ask

- Ask only what the reader alone can decide. Look up facts yourself first.
- Put one choice in each question. "Which supplier, and from when?" is two rows.
- Offer options that differ in kind, and give the same facts for each, such as cost and date. Where it is a real answer, include leaving things as they are or waiting ("Ask me after the trial").

## Write the row

- Put what is due first, one row per decision: the question as its heading, then your recommendation and its consequence in at most two sentences, then the options.
- State a term that could change the answer, such as a cancellation clause, in the row. Put the remaining evidence in the closed `<details>`.
- Give a choice that is easy to undo one line. For one that cannot be undone, say so in the row and on the button.
- Turn numbers into what the reader will feel: "$480, one week of staffing".
- With a date, say why that date and what happens if nobody answers. When you do not know, say that nothing happens until they answer.
- Mark only the recommended option as primary. Mark none where you are missing a fact, which you ask for, or where the choice is personal.

## Fit a long list

With more than about eight decisions of the same kind, such as a queue of fixes to approve, give each one line: its name on the left, small buttons on the right, everything else behind the name. The reader compares and clears rows instead of scrolling past them. Keep the script from `examples/decisions.html`, add these styles after the base, and write the rows like this:

```css
.compact { margin: 0.25rem 0 1.5rem; }
.compact li { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.25rem 1rem; padding: 0.5rem 0; }
.compact details { flex: 1 1 20rem; margin: 0; padding-left: 1.07em; }
.compact summary { padding: 0.2rem 0; text-indent: -1.07em; /* wrapped lines clear the arrow */ color: var(--text); font-weight: 500; }
.compact details p { margin: 0.25rem 0 0.5rem; }
.compact .risk { display: block; text-indent: 0; font-size: 0.8125rem; font-weight: 400; color: var(--alert); }
.compact :is(.options, .choice) { flex: none; align-self: flex-start; gap: 0.25rem; margin: 0; }
.compact button { border-color: transparent; background: none; color: var(--muted); }
.compact button.primary { border-color: var(--line); color: var(--text); }
```

```html
<ol class="compact">
	<li>
		<details>
			<summary>Repaint the platform line at Harbor</summary>
			<p>The line is worn through at two doors. It takes one night. Reported by Ada.</p>
		</details>
		<div class="options">
			<button class="primary" data-message="Harbor platform line: repaint it.">Repaint it</button>
			<button data-message="Harbor platform line: not now.">Not now</button>
		</div>
	</li>
</ol>
```

- Name the row so the reader can answer without opening it. Who reported it, the cause and the evidence go inside the `<details>`.
- Give a row a second line, `<span class="risk">` at the end of its `<summary>`, only for a term that could change the answer.
- Put the recommended option first. It gets an outline and the others none; a filled button on every row points at nothing.
- Group rows under a short heading when a group can be answered together, and give that group one button that says how many it covers ("Ship all 27 small fixes") in place of the one that names them.
- In the message, list the row names under each answer instead of a sentence per row, so it stays under 4000 characters.

## Take the answer

- Button labels say what happens ("Refund $120 and email Ada"), including any side effect. Never "Yes" and "No".
- With more than one decision, option buttons are ordinary buttons that record the choice on the page. After a click, replace the options with the choice and a way to change it.
- End with one `data-amp-action="send"` button, in a row that stays in view once something is chosen. It puts every answer into Amp's editor, where the reader checks and sends them. Keep its `data-amp-message` current as choices change. With a single decision, the options can be send buttons themselves.
- The message makes sense without the page: which decision, what was chosen, and that it replaces earlier answers.
- After the list, while two or more recommendations remain, offer one button that chooses them and name them. Leave out any that cannot be undone, such as deleting, paying or emailing someone, and say they need their own answer.
- On each update, fold settled items into the closed line at the end.
