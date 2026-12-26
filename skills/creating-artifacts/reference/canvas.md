# Canvas

A canvas is a page where people and you arrange things together and see each other's changes at once: a moodboard, a flow of steps, a map of ideas. Use it only when the `artifact` tool takes a `state` argument. This file is all you need for one; the rules for other pages, such as working offline, do not apply.

## Create one

Publish this page unchanged except for its title. The canvas fills the page and already has the tools to move, write, draw, add pictures, undo, and ask you about a selection, so add no controls of your own.

```html
<!doctype html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<title>Night pool posters</title>
	</head>
	<body>
		<script type="module">
			import { openCanvas } from '@ampcode/canvas'
			openCanvas()
		</script>
	</body>
</html>
```

Put the items in `state`, in the same call. Each item is a key `canvas/<id>` with a short readable id:

```json
{
	"action": "publish",
	"kind": "pages",
	"title": "Night pool posters",
	"content_path": ".amp/in/artifacts/night-pool-posters.html",
	"state": {
		"set": {
			"canvas/pool": { "type": "image", "x": 0, "y": 0, "w": 480, "h": 320, "src": "file:///tmp/pool.jpg", "name": "Pool at night" },
			"canvas/why": { "type": "note", "x": 560, "y": 0, "w": 220, "text": "Keep this blue" },
			"canvas/link": { "type": "arrow", "from": "why", "to": "pool" }
		}
	}
}
```

## Items

Every item has `type`, and all but arrows have `x` and `y`, the top left corner in pixels. `z` puts an item in front of others.

- `image`: `src`, `w` and `h` in the proportions of the picture, and `name`, which says what it shows. `src` is an Amp attachment URL, such as one `painter` returned, or a `file://` URL of a picture on your machine, which Amp uploads. Download a picture from the web first.
- `note`: `text`, `w` (about 220), `color`.
- `text`: `text`, `size`, `bold`, `color`, and `w` to wrap it.
- `color`, a swatch that shows its code: `color` as `#rrggbb`, `text`, `w`, `h`.
- `shape`: `shape` (`rectangle`, `pill`, `ellipse`, `diamond`, or `cylinder`), `text` inside it, `w`, `h`, `color`. In a flow, use a rectangle for a step, a pill for a start or end, a diamond for a decision, and a cylinder for stored data, and join them with arrows.
- `arrow`: `from` and `to`, each an item id without `canvas/` or a point `[x, y]`, and `text`.
- `group`, a titled frame drawn around items: `text`, `w`, `h`.
- `draw`: `points` as `[x1, y1, x2, y2, ...]` measured from `x` and `y`, `size`, the line width (5 or 14), and `color`.

Colors are `yellow`, `green`, `blue`, `orange`, `pink`, and `plain`, which fit light and dark mode, or `#rrggbb`, which stays the same in both.

## Lay it out

Leave space between items so none overlap by accident:

- A note is about 24 pixels high plus 23 for each line. A line holds about 24 characters at `w` 220.
- A shape grows to hold its text. In a diamond or ellipse, the text has about 60% of `w`.
- The title of a group sits in the 30 pixels above it.
- An arrow is a straight line between the edges of its two items, with its text in the middle. Place items so that no arrow runs through another item or across the text of another arrow, and move an item when a new arrow would.

## Change one people are using

People move and rewrite items while you work. Read the artifact right before you change its canvas, and place new items in free space. Publish with only `artifact_id` and `state`, and put changes to existing items in `update` with only the fields you mean to change:

```json
{
	"action": "publish",
	"artifact_id": "<artifact id>",
	"state": { "update": { "canvas/why": { "color": "blue" } } }
}
```
