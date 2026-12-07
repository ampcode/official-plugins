# Designing a page that does not look generated

Generated pages converge on the same safe choices, and readers recognize the pattern at a glance: a tracked capital-letter label over a huge headline with one word in color, a grid of rounded cards with icons, a row of big numbers, a colored stripe down the side of a box. A page made by a good designer and engineer looks like a document of its kind, a report, a plan, an email, a spec, with its structure carried by type and space.

Most pages are documents: a plan, a result, a report, an email, a chart. Design them for reading and deciding, with precision and restraint. Ambition shows in the content and in one well-made figure, not in decoration. A landing page or a game may be bolder; the rules on structure, color, and honesty still apply.

## Before you write markup

1. Write the copy first: the point as a plain sentence, then the content in the order the reader needs it.
2. Decide the one thing on the page that gets emphasis: the figure, the email itself, the number that moved, the decision. Everything else is quieter so that it stands out. Spend boldness in one place.
3. Pick the form the content already has. An email is laid out as the email; a schedule is a table; a flow is a diagram; a comparison is two columns or a table. Do not wrap any of them in a generic layout of sections and cards.

## Structure: type and space before boxes

- Separate groups with space and headings, not containers. Keep related lines close, put at least twice as much space between groups as within them, and more space above a heading than below it.
- Use a box (a fill, a border, or a shadow) only for a self-contained object the reader handles as one thing, such as an email, a code block, or a screenshot. Never put a box inside a box, and never give every section one. Test it: if removing the box loses nothing, remove it.
- One edge treatment per element: a hairline border or a fill. Never a border and a shadow together, and never a colored stripe down one edge of a box, a callout, or a quote.
- Keep corner radii small and few: 8px for images, code, and boxes, nothing rounder. Pills only for real tags or states.
- Number things only when they are a sequence the reader follows. A list of points is a list, not "01, 02, 03".
- Never build a grid of identical cards with an icon on top, a row of big-number tiles, or a cluster of pills. Write the points as a list, a table, or short paragraphs.

## Type

- A page opens beside Amp's own 13px interface, so it reads at app scale, not web scale: body 14px, h1 20px, h2 16px, h3 14px in a heavier weight, captions, tables, and chart labels 12 to 13px. `page.css` sets these; use its sizes and add none. The largest text on a page is about 1.4 times the body; a bigger headline makes the page look like a landing page.
- A headline is a heading, not a poster: a sentence that says the point, in sentence case without a final period. Never color, italicize, or bold one word or phrase in it.
- Show importance with place, weight, and color, not size. The first paragraph is the lede at body size. Emphasis inside text is one weight step (400 to 500), never a size change. A page uses three or four sizes and two weights.
- Lines 60 to 75 characters wide (the kit's column). Letter-spacing stays 0 below 24px. `font-variant-numeric: tabular-nums` on numbers that line up or change.
- Never put a label above the title or a heading: no category, status, date, "Part 2", or "Example data" line over the headline, in any case or color. Amp shows the page's state above the page. Say a state the reader needs in the lede, such as "This draft has not been sent", and put "Example data" and sources in the `page-footer`.
- Use capitals only for abbreviations. Use bold rarely and never with italics. Use monospace only for code, commands, and values a reader types, never as a style for labels or numbers.
- Real punctuation: curly quotes, the × sign, the ellipsis character, and dashes used sparingly. Do not join metadata with " · " or end links with "→".

## Color

- Build the page in the kit's neutrals and add one accent last. The accent marks the one thing that matters: a link, a state, the series a chart is about. It is never decoration.
- No gradients, glows, blurred shapes, glass panels, textured or grid backgrounds, or colored shadows.
- Status colors (`--success`, `--warning`, `--destructive`) only where a state is good, at risk, or broken.

## Data, tables, and charts

- Pick the chart by what it shows: change over time is a line, comparing amounts is a bar, a ranking is sorted bars, part of a whole is a stacked bar, a distribution is a histogram. A single number is a sentence, not a chart.
- The chart's title or caption states the finding ("Search is 3× faster at the median"), not the chart type. Units, period, and source go in the caption.
- Start every series gray, then give the accent to the one or two the point is about. Label bars and lines directly in their own color; skip the legend.
- Use grays in steps: gridlines lightest, axis labels darker, the finding darkest. Chart text has two levels only, 12px gray and 13 to 14px in the text color, left-aligned and never rotated (use horizontal bars when labels are long).
- Bars start at zero and lengths match their values. Lines may start elsewhere, without curve smoothing. No dual axes, chart borders, backgrounds, 3D, or shadows. Drop an axis when every value is labeled. Sort categories by value unless they have a natural order.
- Write units on the values ("140 ms", "1.2k"), and never tell good from bad by red and green alone.
- Tables: text left, numbers right in tabular figures with units in the header, quiet header labels, light row lines or none.
- Show a number only if it is real and the reader acts on it. Never decorative sparklines, progress rings, or counters.

## Icons, images, and motion

- No emoji or symbols as icons or bullets. Use the kit's icons only beside text that needs them, one size, in the text color, never in a tinted tile.
- Real screenshots and real figures, never stock-style illustrations or abstract art standing in for the product.
- A page does not move on its own: no entrance or scroll animations, no staggered reveals, no charts that draw themselves, no counting numbers, no pulsing, shimmer, or glow. Pages reload in place while you edit them, so anything that animates on load replays on every publish.
- Motion only answers what the reader does. A hover changes color or opacity in 150ms or less, inside `@media (hover: hover)`. Something that opens, such as a disclosure, a popover, or a mockup's dialog, takes 150 to 250ms with `cubic-bezier(0.23, 1, 0.32, 1)` and closes faster. Animate only `transform` and `opacity`, never `transition: all`, never ease-in, never from `scale(0)` (start at 0.95), and never past 300ms. Under `prefers-reduced-motion: reduce`, keep fades and drop movement.
- A chart animates only when its values change because the reader changed something, and then it moves from the old values to the new ones.

## Copy

- Plain words and the reader's terms. No buzzwords (seamless, unlock, supercharge, elevate), no "Not X. Just Y." lines, no exclamation marks.
- Every number, quote, and name is real or marked "Example data".

## Check before publishing

Take the screenshots the creating-pages skill asks for, then look at each one for these, and fix what you find:

1. Squint: is the one emphasized thing the first thing you see? If two things compete, quiet one.
2. Removal: name each box, label, icon, rule, and color on the page and what it tells the reader. Delete each one whose removal loses nothing, and do not replace it with another ornament.
3. Tells: any label above the title or a heading, a colored headline word, cards or tiles in a grid, a stripe down a box, a box in a box, emoji, gradients, a legend a direct label could replace.
4. Phone: at 390 wide, nothing overflows, the headline is not more than three lines, and tables either fit or scroll inside themselves.
5. Worst case: the longest name, an empty optional field, a number with seven digits, and one item where you expected several still lay out.

## Improving a page that already exists

When asked to make an existing page look better, or when your check above finds problems:

1. Read the page first: its stylesheet, sizes, and colors. A choice applied consistently on purpose is the page's style, not a problem; the same detail done two ways is.
2. Go through it in passes: type, spacing and grouping, color, boxes and edges, motion, content. Write one finding per root cause, at most 15, the worst first, and stop when you run out of real ones.
3. Fix each with the cheapest change that works: delete the thing, then use what the kit already has, then correct a value, and add something new only when none of those works.
4. Back each finding with a screenshot of the page as it renders; a finding about hierarchy or density you cannot see in a screenshot is a guess.
5. Show the result as before and after screenshots of the same pages, and say what changed in a line each.
