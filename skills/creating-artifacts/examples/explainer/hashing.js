// What every page of this explainer shares: the hash, the two ways to place a key on a server,
// and the reader's settings, which live in the address so a reload keeps them.

/** A 32-bit hash of a string: FNV-1a, then a mixing step so that similar keys land far apart. */
export function hash(text) {
	let h = 0x811c9dc5
	for (let i = 0; i < text.length; i++) {
		h ^= text.charCodeAt(i)
		h = Math.imul(h, 0x01000193)
	}
	h ^= h >>> 16
	h = Math.imul(h, 0x85ebca6b)
	h ^= h >>> 13
	h = Math.imul(h, 0xc2b2ae35)
	h ^= h >>> 16
	return h >>> 0
}

export const RING = 2 ** 32
export const KEYS = Array.from({ length: 2000 }, (_, index) => `user:${10000 + index}`)
/** How many points each server gets on the ring once it has virtual nodes. */
export const POINTS = 200
export const serverName = (index) => `cache-${String.fromCharCode(97 + index)}`

/** Modulo placement: the key's hash, divided by the number of servers; the remainder is the server. */
export function moduloOwners(servers) {
	return KEYS.map((key) => hash(key) % servers)
}

/** The points of the servers on the ring, in order. Each server has `points` of them. */
export function ringPoints(servers, points = 1) {
	const all = []
	for (let server = 0; server < servers; server++) {
		for (let point = 0; point < points; point++) {
			all.push({ at: hash(`${serverName(server)}#${point}`), server })
		}
	}
	return all.sort((a, b) => a.at - b.at)
}

/** Ring placement: the first server point at or after the key's hash, going around once. */
export function ringOwners(servers, points = 1) {
	const ring = ringPoints(servers, points)
	return KEYS.map((key) => {
		const at = hash(key)
		let low = 0
		let high = ring.length
		while (low < high) {
			const middle = (low + high) >> 1
			if (ring[middle].at < at) low = middle + 1
			else high = middle
		}
		return ring[low % ring.length].server
	})
}

/** The share of keys whose server differs between two placements. */
export function movedShare(before, after) {
	return before.filter((server, index) => server !== after[index]).length / before.length
}

export const percent = (share) => `${Math.round(share * 100)}%`

/**
 * Writes each value into every element marked `data-fill="<name>"`, so a number in the text
 * always comes from the same computation as the figure beside it.
 */
export function fill(values) {
	for (const [name, value] of Object.entries(values)) {
		for (const element of document.querySelectorAll(`[data-fill="${name}"]`)) {
			element.textContent = String(value)
		}
	}
}

/** Reads settings such as `#servers=5&points=20` from the address, over the given defaults. */
export function readSettings(defaults) {
	const params = new URLSearchParams(location.hash.slice(1))
	const settings = { ...defaults }
	for (const name of Object.keys(defaults)) {
		const value = Number(params.get(name))
		if (params.has(name) && Number.isFinite(value)) settings[name] = value
	}
	return settings
}

/** Writes the settings to the address without adding a step to the Back button. */
export function writeSettings(settings) {
	history.replaceState(history.state, '', `#${new URLSearchParams(settings)}`)
}
