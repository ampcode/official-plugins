# Animation

Read this when something on a `pages` artifact moves. The decisions, curves and durations are adapted from Emil Kowalski's design engineering skills (see `CREDITS.md`).

## Decide whether it moves

1. How often will the reader see it? Anything they repeat, such as filtering, flipping through variants, or moving with the keyboard, changes instantly. Save motion for what they see occasionally.
2. What does it explain? Name one: feedback on a press, where something came from, a change of state, a cause and its effect. If you cannot name one, leave it still. Sections that fade up on scroll and cards that lift on hover explain nothing.
3. What is the one thing to notice? Move that, let at most one other thing follow, and leave the rest still. When a panel slides in, its content is already inside it.

## Make it feel right

```css
:root {
	--ease-out: cubic-bezier(0.23, 1, 0.32, 1); /* entering, leaving, responding */
	--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1); /* moving from one place on screen to another */
}
button { transition: transform 140ms var(--ease-out); }
button:active { transform: scale(0.97); }
@media (prefers-reduced-motion: reduce) {
	button:active { transform: none; }
}
```

- Use `linear` only for constant motion, such as progress or a clock. Avoid `ease-in`: it delays the moment the reader is watching.
- Durations: press 100 to 160ms, a small popover 125 to 200ms, a menu 150 to 250ms, a dialog or drawer 200 to 500ms. A movement that explains a mechanism runs as long as the eye needs to follow it.
- Enter from `scale(0.95)` and `opacity: 0`, never from `scale(0)`. Grow a popover from the control that opened it and a dialog from its center. Leave the way it came in, faster.
- Animate `transform` and `opacity`, which stay smooth while the page works. Name the properties instead of writing `transition: all`.
- Use CSS transitions for anything the reader can trigger twice in a second, because they turn around from where they are. Keyframes start again from the beginning.
- Run related movements together. Put one after the other only when the order means something, and start the second just before the first ends. Offset a group by 30 to 80ms per item, under 300ms in total.
- Next brings content in from the right, Back from the left.

## When the animation is the explanation

- Compute it from the model on the page, so it is right at every setting, and start it when the reader can see it.
- Give the reader the controls: play, step, drag through time, start over. Let them see single steps, because a process that plays by itself is often too fast to follow.
- Show the before and the after as still states too.

## Check it

- Play it at a quarter of its speed and look for jumps, a wrong origin and two states showing through each other. Trigger it again halfway through.
- With `prefers-reduced-motion: reduce`, drop the movement and keep the information: a fade, a color or a number. Explanations jump from step to step.
- Put hover movement inside `@media (hover: hover) and (pointer: fine)`.
