// What every screen of the mockup shares: the example data, and the state a screen keeps in the
// address, so a reload or a publish leaves the reader in the state they were looking at.

/** The states a deploy can be in: the tone and the label of its status. */
export const STATUS = {
	paused: { tone: 'warning', label: 'Canary paused' },
	'rolled-back': { tone: 'danger', label: 'Rolled back' },
	live: { tone: 'success', label: 'Live' },
}

/**
 * The example deploys, newest first. The list and the deploy screen both read them, so a row and
 * the screen it opens always show the same deploy.
 */
export const DEPLOYS = [
	{
		id: 482,
		title: 'Cache dependency install by lockfile hash',
		author: 'Mika Kowalski',
		service: 'checkout-api',
		state: 'paused',
		took: '8m 40s',
		started: '12 min ago',
		build: '6m 12s',
		canary: { rate: '2.4%', baseline: '0.3%', error: 'ECACHEMISS lockfile' },
	},
	{
		id: 481,
		title: 'Split the test run into 8 shards',
		author: 'Ravi Anand',
		service: 'checkout-api',
		state: 'live',
		took: '9m 02s',
		started: '1 h ago',
		build: '6m 22s',
		canary: { rate: '0.3%', baseline: '0.3%', error: 'ETIMEDOUT payments' },
	},
	{
		id: 480,
		title: 'Raise the connection pool to 40',
		author: 'Sofia Lindqvist',
		service: 'orders-db-proxy',
		state: 'rolled-back',
		took: '4m 11s',
		started: '3 h ago',
		build: '1m 43s',
		canary: { rate: '3.1%', baseline: '0.4%', error: 'too many connections' },
	},
	{
		id: 479,
		title: 'Use the smaller base image',
		author: 'Ravi Anand',
		service: 'web',
		state: 'live',
		took: '8m 51s',
		started: 'Yesterday',
		build: '6m 11s',
		canary: { rate: '0.1%', baseline: '0.1%', error: 'ECONNRESET' },
	},
	{
		id: 478,
		title: 'Show the canary error rate on the deploy page',
		author: 'Mika Kowalski',
		service: 'web',
		state: 'live',
		took: '9m 14s',
		started: 'Yesterday',
		build: '6m 34s',
		canary: { rate: '0.1%', baseline: '0.1%', error: 'ECONNRESET' },
	},
]

/** The markup of a deploy's status, for the kit's `.ui-status`. */
export function statusHTML(state) {
	const { tone, label } = STATUS[state]
	return `<span class="ui-status" data-tone="${tone}"><span class="ui-dot"></span>${label}</span>`
}

/**
 * Reads state such as `#show=attention` from the address. `choices` lists the values each name
 * may have, the default first; a value that is not listed, such as one from an address someone
 * typed, falls back to the default.
 */
export function readState(choices) {
	const params = new URLSearchParams(location.hash.slice(1))
	return Object.fromEntries(
		Object.entries(choices).map(([name, allowed]) => {
			const value = params.get(name)
			return [name, value !== null && allowed.includes(value) ? value : allowed[0]]
		}),
	)
}

/** Writes the state to the address without adding a step to the Back button. */
export function writeState(state) {
	history.replaceState(history.state, '', `#${new URLSearchParams(state)}`)
}
