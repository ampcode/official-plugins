# Presentations

Decide first whether the deck will be presented or read alone. A presented slide leaves the explaining to the speaker. A slide read alone carries its own reasoning in a sentence or two.

## Write it

- Write the headlines first. Each is a full sentence with a verb, at most about 12 words and two lines: "Half the morning traffic passes through Central", not "Traffic". Read together, they make the argument: what changed, what proves it, what to do next.
- To people who are waiting for your request, such as a board or your manager, open with the request. To people who are not, such as a prospect, open with what changed in their world and what it costs to ignore, then the better outcome, how you get them there, and the proof.
- Give each slide one point that a stranger gets in about three seconds. Take things off until they do, and split crowded slides instead of shrinking the text.
- End on a slide that can stay up during questions: what you are asking for, or what was shown.
- When someone will present it, put what they should say in an `<aside>` in each slide.

## Compose the frame

Every slide is a 1280 by 720 px frame. Lay each one out in that frame in px, as a poster, not as a web page.

- Fill the frame. The figure takes all the space between the headline and the source line, so bars, diagrams, photos and big numbers grow to fit it. A slide whose lower half is empty needs a larger figure.
- Set headlines at 48 to 56 px, the opening at 80 px or more, body text at 28 px, labels in a figure at 24 px or more, and sources at 18 px. Code is 22 px or more, at most about 14 lines. When something does not fit, cut it or split the slide.
- Show the evidence as a figure the headline describes: a bar pair, one dot per person, a worked sum, a timeline. Crop or redraw a screenshot to the one part that matters. Label the marks directly. The same accent marks the same thing on every slide.
- Change the composition with the content: a full-width chart, a number beside its explanation, a diagram, a full-color slide for the opening, the closing and a turn in the argument. Keep headlines at the same place and size on evidence slides, so only the figure changes as you advance.
- Take the colors from the subject or the organization: one dark or strong field color, one accent, and neutrals. A deck looks the same for everyone, so write plain colors instead of `light-dark()`.
- When a deck should match an earlier one, read that deck with the `artifact` tool and start from its file instead of the example. Keep its styles and the kinds of slides it uses, and replace the content.
- Leave out agenda, thank-you and logo slides, and text the speaker will say.

## Build it

Copy `examples/slides.html`. Keep its two parts marked "The deck" as they are: they scale the slides, move between them, show all of them, show notes, fit phones and print one slide per page. Replace the talk's own styles and the sections. Each slide is a `<section>` with a unique ID directly inside `<main data-amp-deck>`, with a headline, a figure and a source as its rows.

Check it at one size, 1280 by 800, because every other size is the same picture scaled:

- Run `[...document.querySelectorAll('main > section')].filter((s) => s.scrollHeight > 720 || s.scrollWidth > 1280).map((s) => s.id)` in the page. It lists the slides whose content does not fit.
- Press `o` to see all slides at once and take one screenshot. Fix slides that are empty, crowded or look alike, then look at each slide you changed at full size.
