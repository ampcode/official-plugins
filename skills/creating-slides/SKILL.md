---
name: creating-slides
description: "Creates slide decks as pages artifacts with Amp's deck kit: presentations people page through or present full screen, such as a pitch, a product or quarterly review, a project update, a proposal, a talk, an onboarding or teaching deck, or the slide version of a report. Covers the storyline, one idea per slide, the kit's slide layouts (title, section, statement, big numbers, bars, charts and diagrams in SVG, steps, tables, quotes), a deck's colors and type, checking every slide with a contact sheet, and editing one slide at a time. Use when asked for slides, a deck, a presentation, a pitch, a keynote, or to turn a document, plan, or findings into slides. Not for one chart or diagram (a visual) or for a document people read and comment on; the creating-artifacts skill covers those."
metadata:
  feature: artifact-pages
  web-ui-only: true
---

# Creating Slides

A deck is a pages artifact (`artifact` tool, `kind: "pages"`) built with Amp's deck kit. The reader pages through it in a pane beside the thread, presents it full screen, and prints it one slide per page. Each slide is its own small HTML file, so you change one slide with one short edit and the reader stays on the slide they were looking at. The `artifact` tool's description covers publishing and editing files; this skill covers how to make the deck good.

## The standard

A deck makes an argument, one point per slide. Slides are read from across a room and in seconds, so each slide makes its point in a few large words or one picture. The kit carries the look: the stage, the type, the spacing, the colors. Your work is the argument and the choice of layout. A deck fails when its slides are documents: paragraphs, six bullets, a headline that only names a topic.

## Write the storyline first

Before any HTML, write the deck as a list of headlines, one per slide, in a scratch file or your own notes, and build from that list. Post the list for approval first only when the user asked to see an outline.

- Each headline is a full sentence that states the slide's point: "Deploys doubled within six weeks of the switch", not "Deploy frequency". A reader who reads only the headlines, in order, gets the whole argument. If the list does not read as an argument, fix the list before building slides. A `deck-section` slide is the exception: its headline names the part it opens.
- Open with the conclusion. Slide 2 states the whole message in one sentence (a `deck-statement` slide); the rest of the deck earns it. End on what you ask of the audience or what happens next, not on "Thank you" or "Questions?".
- One idea per slide. When a headline makes two claims, make two slides. A deck of 8 to 15 slides fits most requests; say less instead of adding slides.
- Take every number, name, and quote from the material you were given or from what you read, ran, or computed, and put its source in the slide's `<footer>`. When you must invent sample figures, write "Example figures" in the footer.
- Split a deck of more than about eight slides into two or three parts, and open each part after the first with a `deck-section` slide.

## Choose a layout for each headline

Pick the layout from what the headline claims, then start from the example slide of that kind in `examples/deck/slides/`. Each example is a complete slide; copy it and replace its content.

- The deck's name and promise: `01-title.html` (`deck-title`).
- The whole message, or any sentence that should stand alone: `02-summary.html` (`deck-statement`).
- Two or three numbers moved: `03-numbers.html` (`deck-stats`). One number is the point: a single `deck-stat deck-hero`.
- A trend over time: `04-growth.html`, a line chart in SVG beside two sentences (`deck-split deck-wide`).
- A ranking or a breakdown: `05-sources.html` (`ul.deck-bars`), with the one bar the headline is about in the accent color.
- A new part begins: `06-part-two.html` (`deck-section`).
- Two to four parallel points: `07-reasons.html` (`deck-columns`). This replaces the bullet list.
- How something works, or how parts connect: `08-how.html`, a diagram in SVG with boxes and arrows.
- Several items compared on the same attributes: `09-risks.html` (a `<table>`), with the row that matters marked `deck-accent`.
- Someone's words: `10-quote.html` (`blockquote` and `cite` in a `deck-statement`).
- A choice between options: `11-options.html` (`deck-card` in a `deck-split`), with the recommended one marked `deck-accent`.
- A plan or a timeline: `12-plan.html` (`ol.deck-steps`), with `deck-done` on finished steps and `deck-accent` on the current one.
- The ask or the next step: `13-ask.html` (`deck-closing`).

Vary the layouts: no more than two slides of the same kind in a row. A deck where every slide is a headline over bullets reads as a document.

## The files

```
index.html            the deck: its label, and one <amp-slide> per slide, in order
deck.css              this deck's colors and type, and only what the kit lacks
slides/01-title.html  one slide: a single <section>
slides/02-summary.html
…
```

`index.html` has the same shape for every deck: copy `examples/deck/index.html` and change its `<title>`, the `label`, and the `<amp-slide>` lines. It links `/_amp/deck.css` and then `deck.css`, holds `<amp-deck label="…">` with one `<amp-slide src="slides/….html"></amp-slide>` per slide, and ends with `<script type="module" src="/_amp/deck.js"></script>`. The `label` is the short name the kit prints in the corner of every slide except the title, section, and closing slides, with the slide number: the organization and the deck, such as "Example Co · Q3 product review".

A slide file is one `<section>` and nothing else: no `<html>`, `<head>`, `<body>`, `<style>`, or `<script>`. Name files with a two-digit number and a word, such as `04-growth.html`. The order of the `<amp-slide>` lines is the deck's order, so give a slide you add later an unused name, such as `04b-costs.html`, instead of renaming the files after it.

A content slide has three parts, and the kit places them:

```html
<section>
	<header>
		<p class="deck-kicker">Adoption</p>
		<h2>Deploys doubled within six weeks of the switch</h2>
	</header>
	<!-- the body: exactly one part from the list below -->
	<footer>Source: deploy log, weekly mean across 14 teams.</footer>
</section>
```

The kicker is one or two words that name the topic; the headline is the point. Wrap the two or three words a headline is about in `<em>` to set them in the accent color, at most once per slide. The body is centered in the space under the headline; a table or a `<pre>` starts right under it. The footer is the source or one qualifying sentence. Leave it out only on a slide with no number, name, or quote.

## The kit's parts

The stage is 1280 by 720 pixels, scaled to fit the reader's screen, so size everything in pixels and never in `vw`, `vh`, or `rem`. Body text is 26px. Use these parts before writing any CSS of your own.

- Slide kinds, as the section's class: `deck-title`, `deck-section` (a full accent-color slide), `deck-statement`, `deck-closing`. A section without a class is a content slide.
- Text: `deck-kicker`, `deck-lede` (one muted sentence under a headline or statement), `deck-muted`, `deck-small`, `deck-num` (figures of equal width; on a `th` or `td`, right-aligned).
- `deck-columns`: two to four `<div>` children, each with an optional `deck-index` (a number or short label), an `<h3>`, and one `<p>`.
- `deck-stats`: two to four `deck-stat` children, each a `<strong>` number (its unit in `<small>`), a `<span>` that says what it counts, and an optional `<small>` comparison. `deck-accent` marks the one that matters; `deck-hero` makes a single stat fill the slide.
- `ul.deck-bars`: one `<li style="--value: 62">` per bar with a `<span>` label and a `<b>` value; `--value` is the bar's length as a percent of the longest. Set `--deck-bars-label` on the list when labels need more than 260px.
- `ol.deck-steps`: three to five `<li>`, each with `deck-index` (a date or phase), an `<h3>`, and one `<p>`.
- `deck-split`: two children side by side, text and a figure; add `deck-wide` to give the second more room. `<figure>` with an `<img>` and a `<figcaption>` for an image.
- `deck-card`: a surface for a thing that is an object, such as an option or a plan. Do not wrap ordinary text in cards.
- `deck-tag` with `data-tone="good|warn|bad|accent"`: a small status label, always with words.
- `<ul>` and `<ol>`: at most four items of one line each. `<table>`: at most five rows and four columns. `<pre><code>`: at most ten lines. `<blockquote>` with `<cite>`.
- `deck-fill` on the body makes it take all the space under the headline (for a chart or diagram); `deck-top` starts it right under the headline.

## Charts and diagrams

Draw them as inline SVG with class `deck-chart`; no chart library loads. Give the `<svg>` a `viewBox` about as large as the space it fills (for example 680 by 380 beside text, 1104 by 300 across the slide), compute each coordinate from the data, and write the scale in an HTML comment above it, as `04-growth.html` does.

- Chart classes: `deck-grid` (gridlines), `deck-axis`, `deck-series` (a line; gray), `deck-area`, `deck-bar`, `deck-dot`, and `text.deck-label` for the few labels that carry the point. Plain `<text>` is a muted tick label.
- Diagram classes: `deck-node` (a box), `deck-edge` (a line between boxes), `deck-arrow` (its arrowhead, drawn as a small triangle path).
- Add `deck-accent` to the one series, bar, node, or path the headline is about. Everything else stays gray.
- Label lines and bars directly, at their ends. Use no legend, at most three gridlines, and no chart title; the slide's headline is the title.

## Colors and type

`deck.css` sets the deck's look with the kit's variables. Most decks set only the accent:

```css
:root {
	--deck-accent: #b4432a;
}
:root[data-amp-theme='dark'] {
	--deck-accent: #f0906f;
}
```

- The deck follows the reader's light or dark theme, so every color you set needs a value for both, and the accent must read as text on the background in both. Set `theme="light"` or `theme="dark"` on `<amp-deck>` only when the deck must look the same for everyone, such as a brand's colors; then set each color once on `:root`, without a second value for the other theme.
- Variables: `--deck-accent`, `--deck-bg`, `--deck-fg`, `--deck-muted`, `--deck-on-accent` (text on an accent fill), `--deck-good`, `--deck-warn`, `--deck-bad`, `--deck-rule` (hairlines), `--deck-wash` (a faint fill). Use the user's brand color as the accent when they have one. One accent per deck.
- `type="serif"` on `<amp-deck>` sets headlines and big numbers in a serif face, for an editorial or formal deck. The kit uses the reader's system fonts, and fonts from other hosts do not load. To use a font file the user gave you, add it to the artifact (`fonts/brand.woff2`), declare it with `@font-face` in `deck.css`, and set `--deck-display` (headlines and big numbers) or `--deck-font` (all text) to it.
- Add a class to `deck.css` only for something the kit has no part for, and build it from the variables.

## Check every slide before publishing

With a shell and a browser, look at every slide before you publish. Without either, publish and tell the user you could not preview the deck.

1. Write the deck as files in a folder.
2. Run `node scripts/contact-sheet.mjs <folder> --theme light`, then again with `--theme dark`. Each run writes one HTML page with every slide and prints its path and any problems it found.
3. Open each page in the browser, take a full-page screenshot, and look at it. A slide with a red outline has content that is cut off or touches the bottom margin.
4. Fix what you see, then run it again. Use `--columns 1 --slides 4,7` to see single slides at full size.

Fix an overfull slide by cutting words or splitting it in two. Never shrink the type, tighten the spacing, or add scrolling to make content fit. Also check that no headline runs past two lines, no slide looks empty or lopsided, `deck-accent` is on at most one part per slide, and both themes are legible.

After the first publish, check only the slides you changed, with `--slides`.

## Publish and edit

- Publish with `action: "publish"`, `kind: "pages"`, a `title` (the deck's name, two to four words), and one `files` entry per file. Pass files you wrote to disk by `source_path` instead of repeating their text in `content`. Add an image as `images/<name>.png` by `source_path` or `attachment_url` and show it with a relative `src`.
- Link the artifact in your reply with a Markdown link and say in one or two lines what the deck argues. Do not list the slides.
- To change a slide, publish `file_edits` for that slide's file only. To add a slide, publish its new file together with a `file_edits` entry that adds its `<amp-slide>` line to `index.html`. To remove one, pass its file in `delete_paths` and remove its line. The open deck updates in place.
- You cannot see which slide the reader is on. When a request fits more than one slide and names none, ask which.

## Gotchas

- A `<script>` inside a slide file never runs. Styles go in `deck.css`, where every slide shares them, not in a `<style>` in one slide.
- Images, fonts, and scripts from other hosts do not load. Draw simple graphics as SVG, and add photos and screenshots as files of the artifact.
- `<em>` in a headline is the accent color, not italics. Use it for emphasis once, not for decoration.
- A content slide needs its `<header>`: the kit centers the body in the space under it. For a slide without a headline, use a slide kind (`deck-statement`, `deck-section`).
- Do not put a slide's number or the deck's name in the slide; the kit prints both in the corners.
