#!/usr/bin/env node
// Writes one HTML page that shows every slide of a deck folder, so the deck can be checked with a
// screenshot before it is published. The page uses Amp's deck stylesheet, downloaded from Amp
// ($AMP_URL, or https://ampcode.com), and the deck's own stylesheets, and draws each slide on its
// 1280 by 720 stage.
//
// Usage: node contact-sheet.mjs <deck folder> [--theme light|dark] [--columns 2] [--slides 3,7] [--out file.html]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const args = process.argv.slice(2)
if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
	console.log(
		[
			'Usage: node contact-sheet.mjs <deck folder> [options]',
			'',
			'Writes an HTML page with every slide of the deck and prints its path.',
			'Open it in a browser and take a full-page screenshot to check the slides.',
			'',
			'  --theme light|dark   The reader theme to draw (default: light). Check both.',
			'  --columns <n>        Slides per row (default: 2). Use 1 to see slides at full size.',
			'  --slides <list>      Only these slide numbers, such as 3,7 (default: all).',
			'  --out <file>         Where to write the page (default: a file in the temp folder).',
		].join('\n'),
	)
	process.exit(args.length === 0 ? 1 : 0)
}

function option(name, fallback) {
	const index = args.indexOf(`--${name}`)
	if (index === -1) return fallback
	const value = args[index + 1]
	if (value === undefined || value.startsWith('--')) fail(`--${name} needs a value`)
	args.splice(index, 2)
	return value
}

function fail(message) {
	console.error(`contact-sheet: ${message}`)
	process.exit(1)
}

const theme = option('theme', 'light')
if (theme !== 'light' && theme !== 'dark') fail('--theme is light or dark')
const columns = Number(option('columns', '2'))
if (!Number.isInteger(columns) || columns < 1 || columns > 6) fail('--columns is 1 to 6')
const only = option('slides', '')
	.split(',')
	.filter(Boolean)
	.map((value) => Number(value))
const out = option('out', '')
const folder = resolve(args[0] ?? '')

function read(path) {
	try {
		return readFileSync(path, 'utf8')
	} catch {
		fail(`cannot read ${path}`)
	}
}

const index = read(join(folder, 'index.html'))
const deckTag = /<amp-deck\b[^>]*>/i.exec(index)?.[0]
if (!deckTag) fail(`${join(folder, 'index.html')} has no <amp-deck>; this script is for decks`)
const sources = [...index.matchAll(/<amp-slide\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)].map(
	(match) => match[1],
)
if (sources.length === 0) fail('the deck has no <amp-slide src="…"> elements')

const attribute = (name) =>
	new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, 'i').exec(deckTag)?.[1] ?? ''
const escapeAttribute = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')

// The deck's own stylesheets, in order, without the kit's, which comes from Amp.
const stylesheets = [...index.matchAll(/<link\b[^>]*>/gi)]
	.map((match) => match[0])
	.filter((tag) => /rel\s*=\s*["']?stylesheet/i.test(tag))
	.map((tag) => /href\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1] ?? '')
	.filter((href) => href !== '' && !href.startsWith('/_amp/') && !/^[a-z]+:/i.test(href))
const inlineStyles = [...index.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map(
	(match) => match[1],
)

// Amp serves its deck stylesheet to everyone, so the sheet always shows the kit as published.
const kitURL = new URL('/artifact-pages-kit/deck.css', process.env.AMP_URL || 'https://ampcode.com')
	.href
const kit = await fetch(kitURL)
	.then((response) => (response.ok ? response.text() : Promise.reject(new Error(response.status))))
	.catch((error) => fail(`cannot download Amp's deck stylesheet from ${kitURL}: ${error.message}`))
const scale = Math.min(1, 1280 / columns / 1280)
const width = Math.round(1280 * scale)
const height = Math.round(720 * scale)

const problems = []
const REMOTE = /\b(?:src|href)\s*=\s*["']((?:https?:)?\/\/[^"']+)["']/gi

/** Files a slide or the deck shows by a relative address, which must be in the folder. */
function checkLocalFiles(html, from) {
	for (const tag of html.matchAll(/<(?:img|video|audio|source)\b[^>]*>/gi)) {
		const src = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(tag[0])?.[1]
		if (!src || /^(?:[a-z]+:|\/\/|\/_amp\/)/i.test(src)) continue
		if (!existsSync(join(folder, src.replace(/^\.?\//, '').split(/[?#]/)[0]))) {
			problems.push(`${from}: ${src} is not in the deck folder; add the file or fix the path`)
		}
	}
}

function checkRemote(html, from) {
	// A link the reader clicks is fine; anything the page loads from another host is not.
	const loaded = html.replace(/<a\b[^>]*>/gi, '')
	for (const match of loaded.matchAll(REMOTE)) {
		problems.push(
			`${from}: ${match[1].slice(0, 80)} loads from another host, which a published deck cannot do; add the file to the deck`,
		)
	}
	for (const match of html.matchAll(/url\(\s*["']?((?:https?:)?\/\/[^)"']+)/gi)) {
		problems.push(
			`${from}: url(${match[1].slice(0, 80)}) loads from another host; add the file to the deck`,
		)
	}
}

if (!/<title>[^<]+<\/title>/i.test(index)) {
	problems.push("index.html: add a <title>; Amp shows it as the name of the deck's page")
}
checkRemote(index, 'index.html')
for (const href of stylesheets) {
	checkRemote(read(join(folder, href.replace(/^\.?\//, ''))), href)
}

const cells = sources
	.map((source, position) => ({ source, number: position + 1 }))
	.filter(({ number }) => only.length === 0 || only.includes(number))
	.map(({ source, number }) => {
		const html = read(join(folder, source.replace(/^\.?\//, '')))
		if (/<script\b/i.test(html)) {
			problems.push(
				`${source}: a <script> in a slide file never runs; draw with HTML, CSS, and SVG`,
			)
		}
		if (/<style\b/i.test(html)) {
			problems.push(
				`${source}: move the <style> into the deck's stylesheet, where every slide shares it`,
			)
		}
		if (/<(html|body|head)\b/i.test(html)) {
			problems.push(`${source}: a slide file is one <section>, without <html>, <head>, or <body>`)
		}
		if (!/^\s*(<!--[\s\S]*?-->\s*)*<section\b/i.test(html)) {
			problems.push(`${source}: start the slide with <section> so the kit lays it out`)
		}
		checkRemote(html, source)
		checkLocalFiles(html, source)
		return `<div class="cell"><amp-slide data-current data-number="${number}" data-label="${escapeAttribute(attribute('label'))}">${html}</amp-slide><div class="name">${number} · ${escapeAttribute(source)}</div></div>`
	})

const sheet = `<!doctype html>
<html lang="en" data-amp-theme="${theme}" style="color-scheme: ${theme}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src file: data: blob:; media-src file: data: blob:; font-src file: data:">
<base href="${pathToFileURL(folder).href}/">
<title>Contact sheet: ${escapeAttribute(basename(folder))}</title>
<style>${kit}</style>
${stylesheets.map((href) => `<style>${read(join(folder, href.replace(/^\.?\//, '')))}</style>`).join('\n')}
${inlineStyles.map((css) => `<style>${css}</style>`).join('\n')}
<style>
html, body { height: auto; overflow: visible; background: ${theme === 'dark' ? '#2a2a2e' : '#d9d9de'}; }
amp-deck { position: static; display: grid; grid-template-columns: repeat(${columns}, ${width}px); gap: 20px; width: max-content; padding: 20px; overflow: visible; background: none; }
.cell { position: relative; width: ${width}px; height: ${height + 28}px; }
.cell amp-slide, .cell amp-slide[data-current] { position: absolute; top: 0; left: 0; transform: scale(${scale}); transform-origin: 0 0; }
.cell amp-slide:not(:has(> section)) { display: flex; }
.cell .name { position: absolute; bottom: 0; left: 0; font: 13px/20px ui-monospace, monospace; color: ${theme === 'dark' ? '#c9c9d1' : '#44444c'}; }
</style>
</head>
<body>
<amp-deck data-ready ${['theme', 'type'].map((name) => (attribute(name) ? `${name}="${escapeAttribute(attribute(name))}"` : '')).join(' ')}>
${cells.join('\n')}
</amp-deck>
<script>
// Marks every slide whose content is cut off by the stage, runs into the slide's margins, where
// the deck's label and the slide number are printed, or is shortened to an ellipsis.
for (const slide of document.querySelectorAll('amp-slide')) {
	const box = slide.getBoundingClientRect()
	const cut = [...slide.querySelectorAll('*')].some((element) => {
		const rect = element.getBoundingClientRect()
		return rect.width > 0 && (rect.bottom > box.bottom + 1 || rect.right > box.right + 1 || rect.left < box.left - 1 || rect.top < box.top - 1)
	})
	const section = slide.querySelector(':scope > section')
	let tight = false
	if (section) {
		const style = getComputedStyle(section)
		const area = section.getBoundingClientRect()
		const top = area.top + parseFloat(style.paddingTop) * ${scale}
		const bottom = area.bottom - parseFloat(style.paddingBottom) * ${scale}
		tight = [...section.children].some((child) => {
			const rect = child.getBoundingClientRect()
			return rect.height > 0 && (rect.bottom > bottom + 1 || rect.top < top - 1)
		})
	}
	const shortened = [...slide.querySelectorAll('*')].some((element) => getComputedStyle(element).textOverflow === 'ellipsis' && element.scrollWidth > element.clientWidth + 1)
	const message = cut ? 'content is cut off: say less or split the slide' : tight ? 'content runs into the margin: say less or split the slide' : shortened ? 'a label is shortened to an ellipsis: shorten it or give it more room' : ''
	if (message) {
		slide.parentElement.dataset.overflow = cut ? 'cut' : tight ? 'tight' : 'shortened'
		slide.parentElement.querySelector('.name').textContent += '  ← ' + message
		slide.parentElement.querySelector('.name').style.color = '#d43d2f'
		slide.style.outline = '6px solid #d43d2f'
	}
}
document.title = document.querySelectorAll('[data-overflow]').length + ' of ' + document.querySelectorAll('.cell').length + ' slides need a fix'
</script>
</body>
</html>
`

const target = out
	? resolve(out)
	: join(tmpdir(), `${basename(folder)}-contact-sheet-${theme}.html`)
try {
	mkdirSync(dirname(target), { recursive: true })
	writeFileSync(target, sheet)
} catch (error) {
	fail(`cannot write ${target}: ${error.message}`)
}
console.log(`Wrote ${target}`)
console.log(
	`${cells.length} slides, ${columns} per row, ${theme} theme, page width ${columns * width + (columns + 1) * 20}px.`,
)
console.log(`Open ${pathToFileURL(target).href} in a browser and take a full-page screenshot.`)
console.log(
	'The page title counts the slides that need a fix; each has a red outline and says why under it.',
)
for (const problem of problems) console.log(`Problem: ${problem}`)
