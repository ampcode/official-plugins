# Portable HTML

Write one complete HTML document at `.amp/in/artifacts/<name>.html`. Someone should be able to rename the file, move it into an empty directory and open it offline. This applies to decks too.

- Include a title, language, UTF-8 charset and viewport. Put CSS in `<style>`, JavaScript in a classic `<script>` and data in the file. Use system fonts, inline SVG and data URLs for media. Keep private data and credentials out of the source, even in hidden sections.
- Use standard browser APIs. Nothing should depend on Amp, a parent frame, storage access, a server, a CDN, a build step or sibling files. External sources may be ordinary links, not resources the page needs to load.
- Use sections with stable IDs for screens. Use fragment links for navigation, handle `hashchange` and render a sensible default for a missing or unknown fragment. Mark the current link and keep controls usable by keyboard. Preserve inputs across screen changes.

## Fit the page to the task

Show the answer or working state first. Use headings and space to group related information rather than a grid of cards. Make one figure or decision stand out. Let prose wrap and stack columns on narrow screens.

- Dashboard: derive the headline, chart and detail rows from the same filtered data. Give quantities units and show the period and source. Start bars at zero. Handle empty results explicitly.
- Lesson: show a concrete example and let the reader change one input to see the consequence. Prototype: open at the decision and make the whole path through it work, including going back.
- Animation or game: size the canvas to its container, support pointer and keyboard input, and pause the loop when hidden. Provide a way to stop motion.

## Let the reader act in Amp

Use ordinary buttons where the reader makes a decision. Start them `hidden` so they stay out of downloads. Amp reveals the actions this reader can use. Keep the page useful without them.

```html
<button hidden data-amp-action="changes" data-amp-file="src/retry.ts">View Changes</button>
<button hidden data-amp-action="send" data-amp-message="Run the retry tests">Run Tests</button>
<button hidden data-amp-action="ship">Ship</button>
<amp-composer placeholder="Ask about retries…"></amp-composer>
```

- Send buttons, reply forms and `window.amp?.send(text)` send immediately. Make the button clear about what it sends. Use `window.amp?.draft(text)` to fill an empty Amp editor when the reader should edit first. Messages and drafts hold up to 4000 characters.
- Call `window.amp?.ship()` to review the project's Ship prompt or `window.amp?.openChanges(path)` for a changed file. Trigger actions only from a user click. Never claim a request succeeded.
- `data-amp-action="draft"` uses `data-amp-message`. For a custom form, use `<form hidden data-amp-action="reply"><textarea name="message"></textarea><button>Send</button></form>`. The page can read this form. Prefer `amp-composer` for private replies.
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

Open the file directly in a browser with networking off. Inspect it at desktop width and 390px wide. Exercise every control, follow links and go back, reload a deep link, and check for overflow, missing resources and console errors. If you cannot preview it, say what went unchecked.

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
