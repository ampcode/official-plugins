import { env } from '$env/dynamic/private';
import { previewIssuer } from '$lib/server/config';
import type { PageServerLoad } from './$types';

/** Anyone can load this page, so return only public configuration here, never app data. */
export const load: PageServerLoad = ({ url }) => ({
	dark: url.searchParams.get('amp-preview') === 'dark',
	clientID: env.AMP_OAUTH_CLIENT_ID?.trim() ?? '',
	ampOrigin: new URL(previewIssuer()).origin
});
