---
name: creating-pages
description: "Creates pages artifacts: small sites of several HTML pages that open in a pane beside the thread and update in place as you edit them. Use for a visual explainer or interactive lesson with figures the reader can change, a clickable mockup or prototype with several screens or states, a small site such as a landing page or a guide, and a canvas animation, simulation, or micro game. Covers Amp's page kit and view kit, laying out files so edits stay small, keeping the reader's place across edits, previewing in a browser, and publishing. Use when asked to make an existing page look better, to explain something visually, build an interactive explainer or tutorial, mock up or prototype a flow or an app with more than one screen, make a web page or mini site, or make an animation or small game. Not for slide decks (creating-slides) or for one chart, diagram, or small mockup shown inline in a reply (a visual, in creating-artifacts)."
metadata:
  feature: artifact-pages
  web-ui-only: true
---

# Creating Pages

A pages artifact (`artifact` tool, `kind: "pages"`) is a folder of HTML, CSS, and JavaScript files that Amp serves as a small site. It opens in a pane beside the thread, fills that pane, and reloads in place each time you publish, with the reader still on the page and at the scroll position they were at. The `artifact` tool's description covers publishing and editing files. This skill covers what to build and how to make it look and work well.

## Choose pages or something else

- One chart, diagram, calculator, or small mockup that belongs inside your reply is a visual. Prose people read and comment on is a document. The `creating-artifacts` skill covers both.
- Slides people page through or present are a deck: use the `creating-slides` skill.
- Make pages when the work has more than one screen, is too large for the reply column, needs the whole pane (an app mockup, a game), or will be edited over many turns.

## The standard

A page has one job, and the first screen shows it without scrolling or clicking: the explainer's answer, the mockup's deciding state, the email ready to send, the game ready to play. Every control on it does something. It should look like a careful designer and engineer made it, not like a template: read `reference/design.md` before you write the markup of any page people read, and run its check on your screenshots before you publish.

## Rules for every pages artifact

- One HTML file per screen or chapter, with real links between them (`<a href="settings.html">`). `index.html` is required and is where the artifact opens. A state inside one screen, such as a tab, a step, or an open dialog, is not a screen; it goes in the hash (below). Do not put several screens in one file that swaps them with JavaScript: the page menu would list one page, and every edit would touch the same large file.
- Share one stylesheet and at most a few scripts across the pages, and keep every file small. Small files make each change one short `file_edits` entry and let Amp update the open page without a full reload when only a stylesheet changed.
- Give every page a `<title>` of one to three words. Amp shows the titles in the artifact's page menu, so name each page by what it is ("Settings", "The ring"), without repeating the site's name. The menu lists `index.html` first, then the other pages by file name, so when pages have an order, choose file names that sort in that order.
- Keep the reader's place in the address. A publish reloads the page and keeps only the path and `location.hash`, so put a selected tab, a step, or a slider value in the hash (`#step=3`) and read it on load. Write it with `history.replaceState` so the Back button still leaves the page. Copy `readSettings` and `writeSettings` from the explainer's `hashing.js`, or `readState` and `writeState` from the mockup's `app.js`.
- Nothing loads from other hosts: no CDN scripts, web fonts, or remote images. Write the CSS and JavaScript as files of the artifact, draw graphics as inline SVG, and add photos, screenshots, audio, and video as binary files (`images/hero.png`) by `source_path` or `attachment_url`. A text file can be at most 512 KB, so large libraries do not fit.
- The page fills the pane, which can be as narrow as a phone and as wide as a full screen. Check 1280 and 390 wide. Unlike a visual, a page scrolls and `vh` and `height: 100%` work.
- The reader's theme is light or dark. Use the kit's tokens for every color and both themes work; when you set a color yourself, write it as `light-dark(#1a609e, #5b9ddf)`. `data-amp-theme` on `<html>` and `window.amp.theme` hold the theme, and the `amp:settings` event on `window` fires when it changes.
- Downloads, popups, `alert`, and `window.open` do nothing in a page. Links to other sites ask the reader before opening.
- Use real content: real names, numbers, copy, and code from the material at hand. Compute every number a page states from data in the page. Mark invented sample data as "Example data" in the `page-footer`.

## The kit

Every pages artifact serves Amp's own files under `/_amp/`. Link them with absolute paths:

```html
<link rel="stylesheet" href="/_amp/ui.css" />
<link rel="stylesheet" href="/_amp/page.css" />
<link rel="stylesheet" href="site.css" />
<script src="/_amp/ui.js"></script>
```

`/_amp/ui.css` and `/_amp/ui.js` are the view kit that visuals use: Amp's color tokens (`--background`, `--foreground`, `--muted-foreground`, `--border`, `--card`, `--muted`, `--link`, `--chart-1` to `--chart-6`, `--success`, `--warning`, `--destructive`, `--font-sans`, `--font-mono`), its components as classes (`.ui-btn`, `.ui-seg`, `.ui-range`, `.ui-table`, `.ui-chip`, `.ui-status`, `.ui-menu`, `.ui-pane`, `.ui-float`), icons (`<i data-icon="check"></i>`), and `window.ui` charts (`ui.line`, `ui.bars`, `ui.stack`, `ui.sparkline`, `ui.tween`, `ui.format`). For the full list with options, load the `creating-artifacts` skill and read the Tokens, The kit, and Color sections of its `reference/views.md`. Its frame, layout, and type rules are for a small inline view and do not apply to a page, and `ui.download` does nothing in a page.

`/_amp/page.css` is the page kit: the layout and type of a page people read. Use it for explainers, outcome pages, drafts, and small sites, not for app mockups. It sets type at the scale of Amp's own interface (14px body, 20px headline), hides any label above the title, and puts figures on the page instead of in boxes.

- `<main class="page">` is the reading column. Its direct children are the page's parts. Add `page-wide` to a child to let it span wider (figures, tables) or `page-full` for the whole width. Never put running text in a wide part.
- `page-header` opens the page: `<h1>` (the point, as a sentence), `page-lede` (one or two sentences), and an optional `page-meta` row. Never put a label above the `<h1>`; the kit hides `page-kicker`. An outcome page in a Space has no `<h1>`, because Amp shows its title above it; it opens with the lede.
- Plain `<h2>`, `<h3>`, `<p>`, `<ul>`, `<ol>`, `<blockquote>` with `<cite>`, `<pre><code>`, `<table>` (with `page-num` on numeric cells and `page-accent` on the row that matters), and `<hr>` are styled. `page-muted` and `page-small` are for secondary text.
- `<figure>` holds a picture and its `<figcaption>`. Put a diagram, chart, or anything interactive in a `page-stage` inside the figure, with its controls in a `page-controls` row above the drawing.
- `page-callout` is a remark set apart from the column, opened by a `<strong>` title; `data-tone="info|success|warning|danger"` adds a dot. At most one per page, for something the reader must not miss.
- `ol.page-steps` is a sequence the reader follows in order, each `<li>` an `<h3>` and one `<p>`. `page-columns` is two to four parallel points. `page-stats` holds `page-stat` blocks (`<strong>` number, `<span>` what it counts, `<small>` comparison), only for real numbers the page is about. `page-split` puts text beside a figure.
- A site with several pages has a `page-nav` bar before `<main>` (the site's name in a `<span>`, then a link per page, the current one with `aria-current="page"`), a `page-pager` at the foot of each page (`<a rel="prev">`, `<a rel="next">`, each with a `<small>` label), and `page-cards` of `a.page-card` links on the first page. Each file repeats the bar, so keep it to five links or fewer.
- `page-footer` is the small print at the end: sources and how numbers were computed.
- Variables: `--page-accent` (default `var(--chart-1)`), `--page-measure`, `--page-wide`, and `--page-display` (set it to `var(--page-serif)` for serif headlines).

## Quick actions and a reply box

When the reader should act on what a page shows, declare the actions in one `<amp-actions>` element instead of drawing buttons. Amp draws them itself in a bar pinned to the bottom of the pane, styled like the thread composer, and the page scrolls above it. A tap sends a message to the thread that published the page, as the reader. Each page declares its own, so put the element in every page that needs them.

```html
<amp-actions reply="Tell Amp what to change in the email…">
	<amp-action id="send" primary confirm icon="send"
		message="Send this email to dana@example.com now, exactly as shown on the page.">Send Email</amp-action>
	<amp-action icon="pencil" message="Make the email shorter.">Make It Shorter</amp-action>
	<amp-action href="risks.html">See Risks</amp-action>
</amp-actions>
```

- `<amp-action>`'s text is its label, one to three words in Title Case, such as "Send Email" or "Approve Plan". Up to six fit; give the main one `primary`.
- `message` is what the thread receives, written as the reader's request to you, complete enough to act on without the page: "Send this email to dana@example.com now", not "send". `href` instead opens another page of the artifact, or another site after Amp asks the reader.
- Mark every action with an effect outside the thread `confirm`: sending, publishing, merging, deploying, paying, deleting, or approving a plan. Amp draws it like its Ship button: the reader holds it to send (a tap only says to hold), and a confirmed action runs once for everyone; you get a note that the reader approved that exact message, which is their approval for it. Without `confirm`, a tap sends at once.
- `icon` takes one of `send`, `check`, `pencil`, `rocket`, `play`, `mail`, `calendar`, `refresh`, `plus`, `x`, `thumbs-up`, `external-link`.
- `reply` adds a reply box; its value is the placeholder. Add one to most pages people review.
- Once you have carried out an action, publish the page with `done="Sent Dec 7"` on it, or without the action, and update what the page says, such as "Draft" to "Sent". The bar hides a done action, as it hides a confirmed action once its request is delivered, so the page itself must say what happened.
- Do not draw your own fixed bars or buttons that ask the reader to reply; the bar does that, and the page's own buttons cannot reach the thread. The preview script does not draw the bar.

## Build the kind of page you need

Read the reference for the kind, and start from its example by copying the example's files and replacing its content. Each example is complete and follows these rules.

- An explainer, lesson, or guide: `reference/explainers.md`, `examples/explainer/` (three linked pages on consistent hashing, each with an interactive figure).
- A landing page or another small site people read: the same example's page kit parts (`page-nav`, `page-header`, `page-cards`, `page-columns`, `page-stats`). The reference's rules on figures apply only where the page has something to show.
- A mockup or prototype of an app or a flow: `reference/mockups.md`, `examples/mockup/` (three screens of a deploy console, with a working decision).
- A canvas animation, simulation, or game: `reference/canvas.md`, `examples/canvas/` (a small paddle game).
- A draft for someone to send, such as an email or a message: `examples/email/` (the email as it will arrive, with Send and revision actions).

## Check the pages in a browser before publishing

With a shell and a browser, look at every page before you publish. Without either, publish and tell the user you could not preview the pages.

1. Write the files in a folder.
2. Run `node scripts/preview.mjs <folder> --check`. It lists files that cannot be published, references to other hosts, links to missing files, and pages without a title.
3. Start `node scripts/preview.mjs <folder> --port 4173` in the background. It serves the folder as Amp does, with the kit and the same content security policy, and prints each page's address.
4. Open every page at 1280 and at 390 wide and take a screenshot of each. Add `?theme=dark` to an address to see the dark theme; the choice sticks until `?theme=light`. Look at each screenshot.
5. Use every control once and take a screenshot of the result. Check the browser console for errors: a blocked request there is a file that will not load when published.
6. Fix what you see and look again. Stop the preview when you are done.

Look for: text or figures cut off or overflowing sideways at 390, a first screen that does not show the point, a control that changes nothing, a number in the text that disagrees with the figure, a color that disappears in one theme, and everything in the check at the end of `reference/design.md`.

After the first publish, look only at the pages you changed.

## Publish and edit

- Publish with `action: "publish"`, `kind: "pages"`, a `title` (the thing's name, two to four words), and one `files` entry per file. Pass files you wrote to disk by `source_path` instead of repeating their text in `content`.
- Link the artifact in your reply with a Markdown link and say in one or two lines what it shows and what the reader can try. Do not walk through its contents.
- Change published pages with `file_edits` on the files that change, and publish small changes as you go: the user watches the page update. Add a page by publishing its file together with the edits that link to it from the other pages.
- You cannot see which page the reader is on. When a request fits more than one page and names none, ask which.

## Gotchas

- A token's value is text such as `light-dark(#18181b, #ececee)`. CSS and SVG attributes understand it; a canvas `fillStyle` does not. For a canvas, read the color through an element, as `examples/canvas/game.js` does.
- A `.ui-seg` control reports a change with a `change` event whose `event.detail.value` is the chosen button's `data-value`. Set `aria-selected="true"` on the selected button when you render from state.
- Scope your own CSS to your own classes. A bare `p` or `h2` rule in your stylesheet restyles the kit's parts, the ones inside figures and cards included.
- A page that draws after it loads, such as one that fetches `data.json` first, flashes empty when a publish reloads it. Call `const done = window.amp?.hold?.()` at the top of the script and `done?.()` once the page has drawn; Amp then swaps in the new page only when it is ready.
