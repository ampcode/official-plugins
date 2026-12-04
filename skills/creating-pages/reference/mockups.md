# Mockups and prototypes

A mockup as pages is a clickable model of an app or a flow: several screens the reader moves between as they would in the product. It exists to settle a design question, and it succeeds when the reader can decide after using it. `examples/mockup/` is the pattern: three screens of a deploy console that share one stylesheet, with a decision the reader can make.

For one component or one screen shown in a few variants, make a visual instead; the `creating-artifacts` skill's `reference/ui-explorations.md` covers that.

## Mock the real product

- When the mockup is of an existing product, read that product's code first: its colors, type sizes, spacing, radii, and the components the screen would use. Write those values into the mockup's stylesheet as variables and build with them. A mockup styled like Amp does not show how the feature will look in the user's product.
- When the mockup is of Amp, read the surface's DESIGN.md and component source, and build with the view kit (`/_amp/ui.css`), which is Amp's own components.
- When there is no product yet, build with the view kit's tokens and controls for a neutral, finished look.
- Do not link `/_amp/page.css`; it is for pages people read.
- Use real copy and realistic data: real labels, plausible names and numbers, a long title, an error message as the product would word it. Note "Example data" once, in small type.

## The app fills the pane

- The screen is the page. Set `html, body { height: 100% }` and lay the app out on the body: its sidebar or top bar, then the screen's content, which scrolls. Do not draw the app as a card floating in a page, and do not draw a browser window around it.
- A phone app is the exception: draw the screen at 390 by 844 in the middle of the pane, in a plain rounded frame, and keep the same frame on every screen.
- Below 720px wide, the layout changes the way the product's would: the sidebar becomes a bar, tables drop columns. Check 390.

## One file per screen

- Each screen is its own HTML file, and moving between screens is a real link. The reader then sees each screen in Amp's page menu, opens any of them directly, and stays on their screen when you publish a change.
- Every file repeats the app's navigation, so keep that markup short and identical across files, with `aria-current="page"` on the current item.
- One stylesheet (`app.css`) holds the app shell and every shared part. One script (`app.js`) holds shared behavior. A screen's own script is a small `<script type="module">` at its end.
- A state of a screen (an open dialog, an error, a selected tab, the item it shows) lives in the hash, as in `deploy.html#id=482&state=rolled-back`, so a link can open the screen in that state and a reload keeps it. Accept only the values the screen knows and use the default for any other, as `readState` in `examples/mockup/app.js` does: a reader's address can hold a state that a later publish renamed.
- Keep example records in one place (`DEPLOYS` in `app.js`) and render the list and the detail screen from it, so each row opens its own record.
- What the reader changes on one screen and another screen must show, such as a saved setting that the list and the audit log repeat, goes in `localStorage` under one key, read and written inside `try`/`catch` with the example data as the fallback. Offer a Reset that clears it.

## Show and exercise the deciding state

- Each screen opens on the state the design has to get right: the error, the full list, the paused deploy, the long name. The empty state and the happy path are easy; they are not the default.
- The actions the design question is about work: they change the state and the screen shows the result. A mockup where the deciding button does nothing cannot settle anything. Other controls can be inert, but nothing may look broken when clicked.
- Keep each screen's state in one object, render the screen from it, and re-render on every change. Offer a small Reset when an action is one-way.
- Pin open anything that hover would reveal and that matters to the decision.
- Use real `<button>`, `<a>`, and `<input>` elements, with visible keyboard focus. Targets are at least 24px, and 44px for a touch app.

## Comparing directions

- When the question is which of two or three designs to build, make one file per direction of the same screen, with titles that name what each does ("Inline banner", "Blocking dialog"), and a first page that states the question and links to each. Add the shipped behavior as "Today" when it exists.
- Each direction differs on one named axis. Say in one line on each what it costs.
