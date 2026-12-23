# Portable HTML

Write one complete HTML document at `.amp/in/artifacts/<name>.html`. Someone should be able to rename the file, move it into an empty directory and open it offline. This applies to decks too.

- Include a title, language, UTF-8 charset and viewport. Put CSS in `<style>`, JavaScript in a classic `<script>` and data in the file. Use system fonts, inline SVG and data URLs for media. Keep private data and credentials out of the source, even in hidden sections.
- Use standard browser APIs. Nothing should depend on Amp, a parent frame, storage access, a server, a CDN, a build step or sibling files. A saved extra, such as a best score, is fine when the page works without it. External sources may be ordinary links, not resources the page needs to load.
- Use sections with stable IDs for screens. Use fragment links for navigation, handle `hashchange` and render a sensible default for a missing or unknown fragment. Mark the current link and keep controls usable by keyboard. Preserve inputs across screen changes.

## Make it look right

Copy this base into the page's `<style>` and build on it. It suits pages people work with, such as decisions, dashboards and references, as it stands: a page opens beside the thread, so its text and controls match the size of Amp's own. A deck, lesson, prototype, report, landing page or game needs its own type scale. Except for a report, it also needs its own accent, taken from the subject, such as the orange of a station's signs. Check a new accent for contrast in both themes.

```css
:root {
	color-scheme: light dark;
	--bg: light-dark(#ffffff, #161616);
	--soft: light-dark(#f4f4f3, #222222); /* selected row, code, input */
	--text: light-dark(#1c1c1b, #ededec);
	--muted: light-dark(#62625f, #a5a5a1);
	--line: light-dark(#dededb, #383836);
	--accent: light-dark(#1f5fbf, #8ab4f8); /* links, selection, the one thing to notice */
	--alert: light-dark(#b3261e, #f2a29b); /* failures and overdue only */
	--context: light-dark(#a9a9a5, #6a6a66); /* chart marks that are not the point; never text */
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--text); font: 14px/1.55 system-ui, sans-serif; }
main { max-width: 44rem; margin: 0 auto; padding: 2rem 1.25rem 4rem; }
h1 { font-size: 1.25rem; line-height: 1.3; margin: 0 0 0.5rem; text-wrap: balance; }
h2 { font-size: 1rem; line-height: 1.4; margin: 0 0 0.25rem; }
h1, h2, b, strong { font-weight: 600; }
p { margin: 0 0 0.75rem; max-width: 65ch; }
small, .muted { font-size: 0.8125rem; color: var(--muted); }
a, summary { color: var(--accent); }
button, input, select, textarea { font: inherit; color: inherit; }
button { min-height: 1.75rem; padding: 0.15rem 0.625rem; border: 1px solid var(--line); border-radius: 0.375rem; background: var(--bg); font-size: 0.8125rem; font-weight: 500; cursor: pointer; }
button.primary { background: var(--text); border-color: var(--text); color: var(--bg); }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
@media (pointer: coarse) {
	body { font-size: 15px; }
	button, input, select { min-height: 2.75rem; }
	input, select, textarea { font-size: 16px; } /* smaller makes iPhones zoom in on focus */
}
```

- Write every color as `light-dark(light, dark)`. Amp sets the reader's theme through `color-scheme`, which `light-dark()` follows and a `prefers-color-scheme` query can miss. Keep text at 4.5:1 contrast or more in both themes, and never fade text with `opacity`.
- Draw the page in neutrals first. Then give the accent to one kind of thing: links, the current selection, or the mark the headline is about. Buttons stay neutral. Assume success and leave it neutral; color what failed or is late. When nearly everything failed, color only the worst or newest, in the accent.
- Separate groups with space, then a hairline. Draw a box only around something that is an object in its own right, such as a phone screen, a document or a dialog.
- Keep the main heading to three lines at 390px, about ten words. Use at most four text sizes, not counting text inside a drawing or a mocked product. Set repeated items and their labels in body size, and keep the smallest size for controls, sources and dates.
- Leave the page still unless movement explains something. When anything moves beyond a button press, read `reference/animation.md`.
- Get character from one large thing the subject supplies: a drawing, a chart, the product itself, a number that matters. Decoration that would fit any other subject adds none. Cream paper with a serif and dark green, purple gradients, small capital labels above headings, emoji and rows of equal cards all read as generated.

## Say only what the reader needs

- The first screen, at 390px wide as well as on desktop, holds the answer or the first thing to do.
- Name things by what they mean to the reader, not by the system's word for them. If a part needs a caption to explain what it is, rename or remove the part.
- Leave out what the reader cannot act on or learn from. Put the evidence someone may want to check, such as test results, IDs and full drafts, in a closed `<details>` whose summary says what is inside.
- When you republish after something is settled, fold it into one closed line, but keep a settled item visible while the reader still has something to attend or do for it. The page should get shorter as work finishes.

## Let the reader act in Amp

Use ordinary buttons where the reader makes a decision. Start them `hidden` so they stay out of downloads. Amp reveals the actions this reader can use. Keep the page useful without them.

```html
<button hidden data-amp-action="changes" data-amp-file="src/retry.ts">View Changes</button>
<button hidden data-amp-action="send" data-amp-message="Run the retry tests">Run Tests</button>
<button hidden data-amp-action="ship">Ship</button>
<amp-composer placeholder="Ask about retries…"></amp-composer>
```

- Send buttons, reply forms and `window.amp?.send(text)` put the text in Amp's editor under the page, and the reader sends it from there. The editor takes text only while it is empty, so a second click before the reader sends does nothing. When the reader makes several choices, record them on the page and put them all in one message with one button at the end. Messages hold up to 4000 characters.
- Call `window.amp?.ship()` to review the project's Ship prompt or `window.amp?.openChanges(path)` for a changed file. Trigger actions only from a user click. Show what the reader chose, not that it was sent; Amp reports delivery itself.
- Amp controls `hidden` on elements with `data-amp-action`, and resets it whenever the page changes. To hide such a button after a click, hide its container.
- For a custom form, use `<form hidden data-amp-action="reply"><textarea name="message"></textarea><button>Send</button></form>`. The page can read this form. Prefer `amp-composer` for private replies.
- Amp renders the composer and live changes below the HTML, outside its reach. Use `<amp-changes summary></amp-changes>` for the current comparison or `<amp-changes file="src/retry.ts"></amp-changes>` for one file. Use one per page. To open a specific hunk, add `data-amp-excerpt="retry"` to the Changes button and put the unified diff in `<pre id="retry">`.

## Render a published diff

For a snapshot everyone with the artifact can see, use Pierre directly. Amp supplies `FileDiff` via an import map on the hosted page and embeds it in downloads. Only the static import below is supported. Keep a readable fallback for the local source file, which has no import map. Use actual code and escape HTML and script endings.

```html
<div id="diff"><pre>- const limit = 2
+ const limit = 3</pre></div>
<script type="module">
  import { FileDiff } from '@pierre/diffs'
  const containerWrapper = document.getElementById('diff')
  containerWrapper.replaceChildren()
  new FileDiff({ diffStyle: 'unified' }).render({
    containerWrapper,
    oldFile: { name: 'retry.ts', contents: 'const limit = 2\n' },
    newFile: { name: 'retry.ts', contents: 'const limit = 3\n' }
  })
</script>
```

## Check and publish

Open the file directly in a browser with networking off. Take screenshots at desktop width and 390px wide. Exercise every control, follow links and go back, reload a deep link, and check for overflow, missing resources and console errors. Look at the screenshots in both themes and fix what is crowded, faint or unexplained before publishing. If you have no browser, keep the base colors and the example's structure unchanged, and tell the reader what went unchecked.

Call `artifact` with the complete file:

```json
{
	"action": "publish",
	"kind": "pages",
	"title": "Station traffic",
	"content_path": ".amp/in/artifacts/station-traffic.html"
}
```

To update, start from the current revision, edit the HTML and repeat the call with the same `artifact_id` and the revision you edited as `base_revision`. If it has changed, read the latest version and reapply your changes before publishing.
