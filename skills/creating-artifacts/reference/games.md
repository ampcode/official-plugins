# Games and simulations

The scene is the page. Write the game in one sentence first: what the player does, and what makes doing it risky. If there is no reason not to press the button, there is no game yet.

## Design the play

- Give the main action a cost or a risk, and keep changing the situation it is used in. Going faster is not enough.
- In a game that teaches, the move itself uses the idea. If the questions could be swapped for spelling words and the game still worked, redesign it.
- Teach by making the first situation need the first action, with at most eight words on screen and nothing that can go wrong yet. Bring in the next thing after the first has been used. Show help only to a player who is stuck.
- For levels, use one that teaches a thing alone, one that tests it, and one that combines it with something known.
- Forgive near misses in the player's favor: slightly small hazards, slightly large targets, and a press that still counts about 0.1 seconds early or late.

## Make it feel alive

- For every action show that it is possible, that it happened, what it changed and whether that helped. Here good events get a color as well as bad ones.
- Get the movement right with effects off. Then add short sounds made with Web Audio after the first press, then a brief pause on the biggest hits, then a little shake. Match the effect to the size of the event, and offer mute.
- Respond within 100ms of a press.

## Build it

- Let the scene fill the pane, with controls at its edge. Show how to start, the score or state, and how to go again without reloading.
- Update in fixed time steps, separate from drawing, and count at most 0.25 seconds per frame. Otherwise the game runs at double speed on a 120 Hz screen.
- Size the canvas to its container. A canvas cannot use `light-dark()`, so set each one as the `color` of an element and read it back with `getComputedStyle`. Read them again now and then, because Amp can change the theme without an event.
- Support pointer, touch and keyboard. Pause when hidden.
- Provide a way to stop motion. Under `prefers-reduced-motion`, start still, drop shake and decorative movement, and show the same events with sound, color or a number.

## Play it before publishing

With real key presses and taps, play to a win, a loss and a second round, and check that the score changes when it should and resets. Prove that every puzzle or level can be finished, with a solver when there are many.
