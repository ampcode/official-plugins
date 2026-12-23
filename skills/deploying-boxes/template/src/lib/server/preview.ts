import { env } from '$env/dynamic/private';
import { previewIssuer, redirectURI } from './config';
import { verifySignedClaims } from './oauth';

/** Seconds the Box's clock may differ from Amp's. */
const CLOCK_SKEW_SECONDS = 5;

/**
 * The Amp user ID a rail preview request is for, or null. Amp signs the viewer into a JWT that
 * lasts 30 seconds and is valid only for this app's preview endpoint. It is not a sign-in: never
 * create a session from it, return it, or accept it on another route.
 */
export async function previewViewerID(request: Request): Promise<string | null> {
	const token = request.headers.get('x-amp-preview-viewer');
	const clientID = env.AMP_OAUTH_CLIENT_ID?.trim();
	const appURL = redirectURI();
	if (!token || !clientID || !appURL) return null;
	const issuer = previewIssuer();
	const claims = await verifySignedClaims(`${issuer}/preview-jwks`, token).catch(() => null);
	if (!claims) return null;
	const { iat, exp, sub } = claims;
	const now = Math.floor(Date.now() / 1000);
	return claims.iss === issuer &&
		claims.aud === new URL('/api/amp-preview', appURL).href &&
		claims.client_id === clientID &&
		claims.purpose === 'amp-preview' &&
		typeof iat === 'number' &&
		typeof exp === 'number' &&
		exp <= iat + 30 &&
		iat <= now + CLOCK_SKEW_SECONDS &&
		exp > now - CLOCK_SKEW_SECONDS &&
		typeof sub === 'string' &&
		sub
		? sub
		: null;
}
