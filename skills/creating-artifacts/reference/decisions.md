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

## Take the answer

- Button labels say what happens ("Refund $120 and email Ada"), including any side effect. Never "Yes" and "No".
- With more than one decision, option buttons are ordinary buttons that record the choice on the page. After a click, replace the options with the choice and a way to change it.
- End with one `data-amp-action="send"` button, in a row that stays in view once something is chosen. It puts every answer into Amp's editor, where the reader checks and sends them. Keep its `data-amp-message` current as choices change. With a single decision, the options can be send buttons themselves.
- The message makes sense without the page: which decision, what was chosen, and that it replaces earlier answers.
- After the list, while two or more recommendations remain, offer one button that chooses them and name them. Leave out any that cannot be undone, such as deleting, paying or emailing someone, and say they need their own answer.
- On each update, fold settled items into the closed line at the end.
