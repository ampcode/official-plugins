#!/usr/bin/env node
// Serves a folder of pages the way Amp serves a pages artifact, so the pages can be opened and
// checked in a browser before they are published: the folder's files at their relative paths,
// Amp's kit under /_amp/, and the same content security policy, so anything a published page
// could not load fails here too. The kit is downloaded from Amp ($AMP_URL, or
// https://ampcode.com) when a page first asks for it, so the preview shows the kit as published.
//
// Usage: node preview.mjs <folder> [--port 4173] [--check]
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, extname, join, relative, resolve, sep } from 'node:path'

const args = process.argv.slice(2)
if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
	console.log(
		[
			'Usage: node preview.mjs <folder> [options]',
			'',
			'Serves the folder as Amp serves a pages artifact and prints the address of each page.',
			'It runs until stopped, so start it in the background. Add ?theme=dark to an address to',
			'see the page as a reader with the dark theme does; the choice sticks until ?theme=light.',
			'',
			'  --port <n>   The port to listen on (default: 4173).',
			'  --check      Print the problems found in the files and exit, without serving.',
		].join('\n'),
	)
	process.exit(args.length === 0 ? 1 : 0)
}

function fail(message) {
	console.error(`preview: ${message}`)
	process.exit(1)
}

function option(name, fallback) {
	const index = args.indexOf(`--${name}`)
	if (index === -1) return fallback
	const value = args[index + 1]
	if (value === undefined || value.startsWith('--')) fail(`--${name} needs a value`)
	args.splice(index, 2)
	return value
}

const port = Number(option('port', '4173'))
if (!Number.isInteger(port) || port < 1 || port > 65535) fail('--port is a number from 1 to 65535')
const checkOnly = args.includes('--check')
const folder = resolve(args.find((arg) => !arg.startsWith('--')) ?? '')
const kitOrigin = process.env.AMP_URL || 'https://ampcode.com'

// The file types a pages artifact holds, and the type Amp serves each with.
const TEXT_TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.htm': 'text/html; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.mjs': 'text/javascript; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.svg': 'image/svg+xml; charset=utf-8',
	'.txt': 'text/plain; charset=utf-8',
	'.md': 'text/markdown; charset=utf-8',
	'.csv': 'text/csv; charset=utf-8',
	'.xml': 'application/xml; charset=utf-8',
}
const BINARY_TYPES = {
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.gif': 'image/gif',
	'.webp': 'image/webp',
	'.avif': 'image/avif',
	'.ico': 'image/x-icon',
	'.woff2': 'font/woff2',
	'.woff': 'font/woff',
	'.ttf': 'font/ttf',
	'.otf': 'font/otf',
	'.mp3': 'audio/mpeg',
	'.wav': 'audio/wav',
	'.ogg': 'audio/ogg',
	'.m4a': 'audio/mp4',
	'.mp4': 'video/mp4',
	'.webm': 'video/webm',
	'.glb': 'model/gltf-binary',
}
const MAX_TEXT_BYTES = 512 * 1024
const MAX_BINARY_BYTES = 20 * 1024 * 1024
const MAX_FILES = 200

// The policy of every page of a pages artifact: a page loads from its own address only.
const POLICY = [
	"default-src 'none'",
	"script-src 'self' 'unsafe-inline' 'unsafe-eval'",
	"style-src 'self' 'unsafe-inline'",
	"img-src 'self' data: blob:",
	"font-src 'self' data:",
	"media-src 'self' data: blob:",
	"connect-src 'self'",
	"frame-src 'self'",
	"worker-src 'self'",
	"object-src 'none'",
	"base-uri 'self'",
	"form-action 'self'",
].join('; ')

// Stands in for Amp's runtime: the reader's theme, as `data-amp-theme` and the color scheme, and
// hiding `<amp-actions>`, which Amp draws as its own bar below the page.
const THEME_SCRIPT = `<script>(() => {
const asked = new URLSearchParams(location.search).get('theme');
if (asked === 'light' || asked === 'dark') sessionStorage.setItem('amp-preview-theme', asked);
const theme = sessionStorage.getItem('amp-preview-theme') === 'dark' ? 'dark' : 'light';
document.documentElement.dataset.ampTheme = theme;
document.documentElement.style.colorScheme = theme;
window.amp = { theme, presenting: false };
addEventListener('DOMContentLoaded', () => {
for (const actions of document.querySelectorAll('amp-actions')) actions.hidden = true;
});
})()</script>`

function withThemeScript(html) {
	const anchor =
		/<head(?:\s[^>]*)?>/i.exec(html) ??
		/<html(?:\s[^>]*)?>/i.exec(html) ??
		/<!doctype[^>]*>/i.exec(html)
	if (!anchor) return THEME_SCRIPT + html
	const at = anchor.index + anchor[0].length
	return html.slice(0, at) + THEME_SCRIPT + html.slice(at)
}

function listFiles(directory) {
	let entries
	try {
		entries = readdirSync(directory, { withFileTypes: true })
	} catch {
		fail(`cannot read the folder ${directory}`)
	}
	return entries
		.filter((entry) => !entry.name.startsWith('.') && entry.name !== 'node_modules')
		.flatMap((entry) =>
			entry.isDirectory() ? listFiles(join(directory, entry.name)) : [join(directory, entry.name)],
		)
}

const files = listFiles(folder).map((path) => ({
	path,
	name: relative(folder, path).split(sep).join('/'),
	extension: extname(path).toLowerCase(),
	bytes: statSync(path).size,
}))

const KIT_NAMES = ['ui.css', 'ui.js', 'page.css', 'deck.css', 'deck.js', 'runtime.js']
const PATH_SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]*$/
const REMOTE = /^(?:https?:)?\/\//i

/** Where a relative address in `from` points, as a path in the folder. */
function resolveTarget(from, target) {
	const clean = target.split(/[?#]/)[0]
	return clean.startsWith('/') ? clean.slice(1) : join(dirname(from), clean).split(sep).join('/')
}

function findProblems() {
	const problems = []
	const names = new Set(files.map((file) => file.name))
	if (!names.has('index.html')) problems.push('index.html is missing; the artifact opens on it')
	if (files.length > MAX_FILES) {
		problems.push(`${files.length} files; an artifact holds at most ${MAX_FILES}`)
	}

	/** A file the page loads, which must be in the folder or one of Amp's own. */
	function checkLoaded(file, target) {
		if (
			target === '' ||
			target.includes('${') ||
			/^(?:data|blob|mailto|tel|javascript):/i.test(target)
		)
			return
		if (REMOTE.test(target)) {
			problems.push(
				`${file.name}: ${target.slice(0, 90)} loads from another host, which a published page cannot do; put the file in the folder`,
			)
			return
		}
		if (target.startsWith('#')) return
		if (target.startsWith('/_amp/')) {
			if (!KIT_NAMES.includes(target.slice('/_amp/'.length).split(/[?#]/)[0])) {
				problems.push(
					`${file.name}: ${target} does not exist; Amp serves ui.css, ui.js, page.css, deck.css, and deck.js`,
				)
			}
			return
		}
		const resolved = resolveTarget(file.name, target)
		if (resolved === '' || resolved.endsWith('/')) return
		if (!names.has(resolved))
			problems.push(`${file.name}: ${target} points at a file that is not in the folder`)
	}

	function checkScript(file, source) {
		const specifiers = [
			...source.matchAll(/(?<=[\s}])from\s*["']([^"'\s]+)["']/g),
			...source.matchAll(/(?<![.\w])import\s*\(?\s*["']([^"'\s]+)["']/g),
			...source.matchAll(/\bnew\s+(?:Shared)?Worker\(\s*["']([^"'\s]+)["']/g),
		].map((match) => match[1])
		for (const specifier of specifiers) {
			if (REMOTE.test(specifier) || /^[./]/.test(specifier)) checkLoaded(file, specifier)
			else
				problems.push(
					`${file.name}: import "${specifier}" names a package; a page can only import files of the artifact, by a relative path`,
				)
		}
		for (const match of source.matchAll(/\bfetch\(\s*["'`]((?:https?:)?\/\/[^"'`]+)/g)) {
			problems.push(
				`${file.name}: fetch("${match[1].slice(0, 80)}") asks another host, which a published page cannot do; put the data in a file of the artifact`,
			)
		}
	}

	function checkStyles(file, source) {
		for (const match of source.matchAll(/url\(\s*["']?([^)"']+)["']?\s*\)/gi))
			checkLoaded(file, match[1].trim())
		for (const match of source.matchAll(/@import\s+["']([^"']+)["']/gi)) checkLoaded(file, match[1])
	}

	for (const file of files) {
		if (
			!file.name.split('/').every((segment) => PATH_SEGMENT.test(segment)) ||
			file.name.length > 200
		) {
			problems.push(
				`${file.name}: rename it; use letters, digits, ".", "_", and "-" in each part of a path, and start each part with a letter or digit`,
			)
		}
		const text = file.extension in TEXT_TYPES
		if (!text && !(file.extension in BINARY_TYPES)) {
			problems.push(
				`${file.name}: a pages artifact cannot hold a ${file.extension || 'file without an extension'} file`,
			)
			continue
		}
		if (text && file.bytes > MAX_TEXT_BYTES) {
			problems.push(
				`${file.name}: ${Math.round(file.bytes / 1024)} KB; a text file is at most 512 KB`,
			)
		}
		if (!text && file.bytes > MAX_BINARY_BYTES) {
			problems.push(`${file.name}: a binary file is at most 20 MB`)
		}
		if (!text) continue
		const source = readFileSync(file.path, 'utf8')
		if (file.extension === '.css') checkStyles(file, source)
		if (file.extension === '.js' || file.extension === '.mjs') checkScript(file, source)
		if (file.extension !== '.html' && file.extension !== '.htm') continue

		// Code shown to the reader is not code the page runs.
		const html = source.replace(/<!--[\s\S]*?-->/g, '').replace(/<pre\b[\s\S]*?<\/pre>/gi, '')
		for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))
			checkScript(file, match[2])
		for (const match of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi))
			checkStyles(file, match[1])
		const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (tag) =>
			tag.slice(0, tag.indexOf('>') + 1),
		)
		for (const tag of markup.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)) {
			const name = tag[1].toLowerCase()
			const attribute = (attributeName) =>
				new RegExp(`\\b${attributeName}\\s*=\\s*["']([^"']*)["']`, 'i').exec(tag[2])?.[1]
			const src = attribute('src')
			const href = attribute('href')
			if (src !== undefined) checkLoaded(file, src)
			if (href === undefined) continue
			// A link to another site is fine: the reader is asked before it opens.
			if (name === 'a' || name === 'area') {
				if (!REMOTE.test(href)) checkLoaded(file, href)
			} else {
				checkLoaded(file, href)
			}
		}
		if (!/<title>[^<]+<\/title>/i.test(source)) {
			problems.push(`${file.name}: add a <title>; Amp shows it as the page's name in the page menu`)
		}
	}
	return [...new Set(problems)]
}

const problems = findProblems()
for (const problem of problems) console.log(`Problem: ${problem}`)
if (checkOnly) {
	console.log(problems.length === 0 ? 'No problems found.' : `${problems.length} problems found.`)
	process.exit(problems.length === 0 ? 0 : 1)
}

function send(response, status, type, body, extra = {}) {
	response.writeHead(status, {
		'Content-Type': type,
		'Cache-Control': 'no-store',
		'X-Content-Type-Options': 'nosniff',
		...extra,
	})
	response.end(body)
}

/** Amp's kit files by name, each downloaded once. */
const kitFiles = new Map()
function kitFile(name) {
	if (!kitFiles.has(name)) {
		const url = new URL(`/artifact-pages-kit/${name}`, kitOrigin).href
		const file = fetch(url).then((response) =>
			response.ok
				? response.text()
				: Promise.reject(new Error(`${url} answered ${response.status}`)),
		)
		// A failed download is tried again on the next request.
		file.catch(() => kitFiles.delete(name))
		kitFiles.set(name, file)
	}
	return kitFiles.get(name)
}

const server = createServer((request, response) => {
	let pathname
	try {
		pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname)
	} catch {
		return send(response, 400, 'text/plain; charset=utf-8', 'Bad request')
	}
	if (pathname.startsWith('/_amp/')) {
		const name = pathname.slice('/_amp/'.length)
		if (!KIT_NAMES.includes(name)) {
			return send(response, 404, 'text/plain; charset=utf-8', 'Not found')
		}
		kitFile(name).then(
			(body) => send(response, 200, TEXT_TYPES[extname(name)], body),
			(error) => {
				console.error(`preview: cannot download Amp's kit: ${error.message}`)
				send(response, 502, 'text/plain; charset=utf-8', `Cannot download ${pathname} from Amp`)
			},
		)
		return
	}
	const name = pathname === '/' || pathname.endsWith('/') ? `${pathname}index.html` : pathname
	const path = resolve(folder, `.${name}`)
	const type = TEXT_TYPES[extname(path).toLowerCase()] ?? BINARY_TYPES[extname(path).toLowerCase()]
	if (!(path === folder || path.startsWith(folder + sep)) || !type) {
		return send(response, 404, 'text/plain; charset=utf-8', 'This page does not exist.')
	}
	let body
	try {
		body = readFileSync(path)
	} catch {
		return send(response, 404, 'text/plain; charset=utf-8', 'This page does not exist.')
	}
	if (type.startsWith('text/html')) body = withThemeScript(body.toString('utf8'))
	send(response, 200, type, body, { 'Content-Security-Policy': POLICY })
})

server.on('error', (error) => {
	fail(
		error.code === 'EADDRINUSE'
			? `port ${port} is in use; pass another with --port`
			: `cannot listen on port ${port}: ${error.message}`,
	)
})
server.listen(port, '127.0.0.1', () => {
	const pages = files.filter((file) => file.extension === '.html' || file.extension === '.htm')
	console.log(`Serving ${folder} as a pages artifact. Pages:`)
	for (const page of pages.slice(0, 40)) console.log(`  http://localhost:${port}/${page.name}`)
	if (pages.length > 40) console.log(`  and ${pages.length - 40} more`)
	console.log('Add ?theme=dark to an address for the dark theme. Stop with Ctrl-C.')
})
