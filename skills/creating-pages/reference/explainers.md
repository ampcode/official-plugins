# Explainers and pages people read

An explainer teaches one thing: how a system works, why a design was chosen, what an algorithm does. It succeeds when the reader could explain the thing to someone else afterwards. `examples/explainer/` is the pattern: three linked pages built with the page kit, each with one interactive figure.

## Decide what the page says

- Write the one sentence the reader should leave with before anything else. It is the page's `<h1>`, written as a claim: "A new server takes over one arc of the ring", not "The hash ring". The `page-lede` under it says why in one or two sentences. A reader who stops after the header still has the answer.
- Teach in the order the reader needs: the problem first, in terms they already know, then the idea, then what the idea costs or gets wrong. Do not open with history, definitions, or a table of contents.
- One page answers one question. When the subject has parts that each stand alone, make one page per part (two to five pages) and link them; otherwise use `<h2>` sections on one page.
- Take the content from the real thing: the actual code, names, numbers, and behavior of the system you are explaining. Read it before you write. An explainer of a codebase quotes its real functions and files.

## Figures do the teaching

- Every section's main point gets a figure, and the figure comes before the paragraphs that discuss it. The first figure is on the first or second screen.
- A figure shows one thing. Its `<figcaption>` opens with a bold sentence that states what the figure shows, with its numbers: "Adding server 5 moves 81% of keys with modulo and 21% on a ring." Generate that sentence from the same data the figure draws, so the two cannot disagree.
- Choose the drawing the claim needs. How parts connect is a diagram in inline SVG, with boxes for parts and lines with arrowheads for what passes between them. A quantity is a chart (`ui.bars`, `ui.line`). A share of a whole can be a field of dots. A process is `ol.page-steps` or a diagram the reader steps through.
- Draw in grays and color only what the sentence names, in `var(--page-accent)`. One hue means one thing across all pages.
- Put the figure in a `page-stage` inside a `<figure class="page-wide">`. Text stays in the 680px column.

## Make a figure interactive when it answers "what if"

- Add a control when the reader would otherwise ask what happens with a different value: more servers, a longer timeout, the other strategy. A figure nobody would want to change stays still.
- The default state already proves the page's claim. Pick default values where the effect is plain to see, and check the screenshot: a default that happens to show a 1% effect teaches nothing.
- Compute what the figure shows from a real model in the page's script, not from numbers typed in for each setting. `examples/explainer/hashing.js` hashes 2,000 keys and counts.
- Use the kit's controls (`.ui-range`, `.ui-seg`, `.ui-btn`) in a `page-controls` row, each with a label and its current value in an `<output>`.
- Keep the settings in one object, keep them in the address hash, and redraw everything from that object on every change: the drawing, the caption, and every number in the surrounding text that depends on it. Mark such numbers with a `data-` attribute and fill them in the same render function.
- Animate only a value that changes, for under 300ms, and not at all under `prefers-reduced-motion: reduce`.

## Write the prose

- Paragraphs of two to four sentences. Define a term where it first appears.
- A heading states what its section establishes ("Why modulo moves almost everything"), not a label ("Background").
- A `page-callout` is for the thing people get wrong, not for ordinary points.
- End with what the idea costs, where it stops working, or what to read next. Do not end with a summary of the page.
- Put sources and how the numbers were computed in the `page-footer`.

## A site of several pages

- Every page has the same `page-nav` bar, with the current page marked, and a `page-pager` to the previous and next page.
- The first page states the whole subject's point and links to the parts with `page-cards`.
- Each page stands alone: a reader who opens page 3 from the page menu can follow it.
- Shared code and styles live in one `site.css` and one script module that pages import.
