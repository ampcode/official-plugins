import { json } from '@sveltejs/kit';
import { canAccessApp } from '$lib/server/auth';
import { countEntries, listEntries } from '$lib/server/db';
import { previewViewerID } from '$lib/server/preview';
import type { RequestHandler } from './$types';

/** Data for the rail preview. Amp calls this from its servers; see `$lib/server/preview`. */
export const GET: RequestHandler = async ({ request }) => {
	const id = await previewViewerID(request);
	if (!id) return json({ error: 'unauthorized' }, { status: 401 });
	if (!canAccessApp({ id })) return json({ error: 'forbidden' }, { status: 403 });
	return json({
		count: countEntries(),
		latest: listEntries(2).map(({ userName, body }) => ({ userName, body: body.slice(0, 80) }))
	});
};
