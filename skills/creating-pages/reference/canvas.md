# Canvas animations, simulations, and games

A canvas page draws with code: an animation, a simulation of a process, a micro game. The canvas 2D API and WebGL both work in a pages artifact. `examples/canvas/` is the pattern: a small paddle game in three files (`index.html`, `game.css`, `game.js`). Start from it; its loop, sizing, and input handling are what pages need.

## What is and is not available

- Nothing loads from other hosts, and a text file can be at most 512 KB. Write the drawing code yourself with the canvas 2D API or raw WebGL. A library must be a file of the artifact and fit that limit, which rules out three.js; say so when the user asks for it, and offer raw WebGL or 2D canvas.
- Images, sounds, and fonts are binary files of the artifact, loaded by relative URL. Play sound only after the reader's first click or key press.
- Put the code in its own file, such as `game.js`, loaded with `<script type="module">`, and split a large one into modules so edits stay small.

## The page

- The canvas fills the pane under one line of text that says what this is and how to control it. Set `html, body { height: 100% }`, lay the body out as a grid, and size the canvas in CSS to fill its cell.
- Use the view kit (`/_amp/ui.css`) for the text, buttons, and score around the canvas.
- A game or simulation is still until the reader starts it: at rest the page shows the first frame drawn and a Play button, so a screenshot of the page shows what it is.

## The loop

- Size the canvas backing store to its CSS box times `devicePixelRatio`, scale the context by the ratio, and do it again whenever a `ResizeObserver` reports a new size. Draw in CSS pixels. The pane's size changes when the reader drags its edge or presents full screen.
- Run one `requestAnimationFrame` loop that advances the state by the time elapsed since the last frame, capped at about 1/30 s so a tab that was in the background does not jump. Never advance by a fixed amount per frame; screens refresh at different rates.
- Stop the loop while `document.hidden` and when the game is over, and start it again on `visibilitychange`. Keep the ID `requestAnimationFrame` returns and cancel it before each start, so there is never a second loop.
- Keep all state in one object, with one function that advances it and one that draws it. Drawing never changes state.
- Under `prefers-reduced-motion: reduce`, an animation that plays by itself shows a still frame and a Play button instead.

## Input

- Support the pointer and the keyboard for the same actions. Set `touch-action: none` on the canvas so a drag controls the game and does not scroll the page.
- The page is in a frame, so keys reach it only after the reader clicks in it. Give the canvas `tabindex="0"`, focus it when play starts, and call `preventDefault` on the keys you use so arrows and space do not scroll.
- Show the score or the simulation's readout in HTML next to the canvas, not drawn into it, so it is sharp and readable.
- A game has an end and a way to start again: a "Play Again" button that takes focus when the game is over.

## Colors

- Take colors from Amp's tokens so the drawing matches the reader's theme. A token's value is text such as `light-dark(#18181b, #ececee)`, which a canvas cannot paint with: set the token as an element's `color`, read that element's computed `color`, and use the result, as `readColors` in `examples/canvas/game.js` does.
- Read the colors again and redraw on the `amp:settings` event on `window`, which fires when the reader changes theme.

## Check it

Run the preview and take a screenshot at rest. Then start it, wait a second or two, and take another, to see that it moves and that the console shows no errors. A game you cannot play in a headless browser still needs this: check that the ball, the score, and the end state appear.
