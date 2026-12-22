# Presentations

Decide first whether the deck will be presented or read alone. A presented slide leaves the explaining to the speaker. A slide read alone carries its own reasoning in a sentence or two.

## Write it

- Write the headlines first. Each is a full sentence with a verb, at most about 12 words and two lines: "Half the morning traffic passes through Central", not "Traffic". Read together, they make the argument: what changed, what proves it, what to do next.
- To people who are waiting for your request, such as a board or your manager, open with the request. To people who are not, such as a prospect, open with what changed in their world and what it costs to ignore, then the better outcome, how you get them there, and the proof.
- Give each slide one point that a stranger gets in about three seconds. Take things off until they do, and split crowded slides instead of shrinking the text.
- End on a slide that can stay up during questions: what you are asking for, or what was shown.

## Make it look like a talk

- People read a slide from across a room. Size the headline at 4 to 6% of the slide's width, body text at 2% or more, and sources at 1.3% or more, and cap each by height so the controls stay on screen.
- Show the evidence as a figure the headline describes, drawn large: a bar pair, one dot per person, a worked sum, a timeline. Crop or redraw a screenshot to the one part that matters, because a whole screen is unreadable from a seat. Label the marks directly. The same accent marks the same thing on every slide.
- Give the opening and closing slides something to look at too. The opening has the largest type of the deck; the closing shows what the decision changes, such as dates, money or before and after.
- Take the accent from the subject or the organization. Keep headlines at the same height and size on evidence slides, so only the figure changes as you advance.
- Leave out agenda, thank-you and logo slides, and text the speaker will say.

## Build it

Use `examples/slides.html` as the working shell and replace its colors and figures. Keep every slide in the same document as a section with a unique ID. Use responsive type and leave room for the controls. On small screens let long content scroll rather than clipping it.

- Show one slide at a time with Previous, Next and the current position. Support arrow keys, Page Up and Page Down (what clickers send), Home and End without taking keys from form inputs. Make the first and last boundaries clear. Open a linked slide directly.
- In print CSS, show all slides in order, hide navigation, and start a new page before each slide except the first. Keep labels legible without background colors.
- Step through every slide at presentation and narrow widths. Print to PDF from a middle slide and check that each slide occupies one page, with no clipped text, controls or blank pages.
