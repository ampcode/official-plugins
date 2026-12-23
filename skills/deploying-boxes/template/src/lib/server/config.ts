import { env } from '$env/dynamic/private';
import type { OAuthConfig } from './oauth';

/** Amp API resource indicator, shared by WorkOS-hosted and Amp-hosted OAuth clients. */
export const AMP_RESOURCE_URL = 'https://ampcode.com/api/v2';

const WORKOS_OAUTH_ISSUER = 'https://auth.ampcode.com';
const AMP_OAUTH_ISSUER = 'https://ampcode.com/oauth';

export const SESSION_SECRET = env.APP_SESSION_SECRET?.trim() ?? '';

/**
 * Default OIDC issuer when AMP_OAUTH_ISSUER is unset, inferred from the client ID prefix so
 * existing deployments with only AMP_OAUTH_CLIENT_ID and AMP_OAUTH_CLIENT_SECRET keep working.
 */
export function defaultOAuthIssuer(clientID: string): string {
	return clientID.startsWith('amp_client_') ? AMP_OAUTH_ISSUER : WORKOS_OAUTH_ISSUER;
}

/**
 * Issuer of the viewer JWT on rail preview requests. It is always Amp itself, also when WorkOS
 * hosts the app's OAuth client.
 */
export function previewIssuer(): string {
	const issuer = env.AMP_OAUTH_ISSUER?.trim() || AMP_OAUTH_ISSUER;
	return issuer === WORKOS_OAUTH_ISSUER ? AMP_OAUTH_ISSUER : issuer;
}

/**
 * Where Amp sends the user back after sign-in. On a Box this defaults to the deployment URL,
 * so only local development needs to set AMP_OAUTH_REDIRECT_URI explicitly.
 */
export function redirectURI(): string {
	const explicit = env.AMP_OAUTH_REDIRECT_URI?.trim();
	if (explicit) return explicit;
	const deploymentURL = env.AMP_DEPLOYMENT_URL?.trim();
	return deploymentURL ? new URL('/auth/callback', deploymentURL).toString() : '';
}

export const SECURE_COOKIES = !redirectURI().startsWith('http://');

function isLoopback(hostname: string): boolean {
	return ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
}

function validateOAuthIssuer(value: string): string | null {
	if (value.endsWith('/')) {
		return 'AMP_OAUTH_ISSUER must not end with /';
	}
	try {
		const parsed = new URL(value);
		if (
			parsed.search ||
			parsed.hash ||
			parsed.username ||
			parsed.password ||
			(parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLoopback(parsed.hostname)))
		) {
			return 'AMP_OAUTH_ISSUER must be an HTTPS URL without query, fragment, or credentials (HTTP only on loopback)';
		}
	} catch {
		return 'AMP_OAUTH_ISSUER must be a valid URL';
	}
	return null;
}

export function oauthConfigurationError(): string | null {
	for (const name of ['AMP_OAUTH_CLIENT_ID', 'AMP_OAUTH_CLIENT_SECRET']) {
		if (!env[name]?.trim()) return `Missing ${name}`;
	}
	const explicitIssuer = env.AMP_OAUTH_ISSUER?.trim();
	if (explicitIssuer) {
		const issuerError = validateOAuthIssuer(explicitIssuer);
		if (issuerError) return issuerError;
	}
	const sessionSecret = env.APP_SESSION_SECRET?.trim() ?? SESSION_SECRET;
	if (sessionSecret.length < 32) return 'APP_SESSION_SECRET must contain at least 32 characters';
	const uri = redirectURI();
	if (!uri) return 'Missing AMP_OAUTH_REDIRECT_URI';
	try {
		const parsed = new URL(uri);
		if (
			parsed.pathname !== '/auth/callback' ||
			parsed.search ||
			parsed.hash ||
			parsed.username ||
			parsed.password ||
			(parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLoopback(parsed.hostname)))
		) {
			return 'AMP_OAUTH_REDIRECT_URI must be an exact HTTPS /auth/callback URI (HTTP only on loopback)';
		}
	} catch {
		return 'AMP_OAUTH_REDIRECT_URI must be a valid URL';
	}
	return null;
}

/**
 * OAuth configuration for this client's provider (WorkOS or Amp-hosted). Endpoints are resolved
 * lazily from `${issuer}/.well-known/openid-configuration` when an OAuth flow runs.
 */
export function getOAuthConfig(): OAuthConfig {
	const problem = oauthConfigurationError();
	if (problem) throw new Error(problem);
	const clientID = env.AMP_OAUTH_CLIENT_ID!.trim();
	return {
		issuer: env.AMP_OAUTH_ISSUER?.trim() || defaultOAuthIssuer(clientID),
		resourceURL: AMP_RESOURCE_URL,
		clientID,
		clientSecret: env.AMP_OAUTH_CLIENT_SECRET!.trim(),
		redirectURI: redirectURI()
	};
}
