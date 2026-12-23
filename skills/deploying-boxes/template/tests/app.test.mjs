// Boots the production build (`pnpm build` runs first via `pnpm test`) with a mocked Amp and
// checks the behaviour that must hold before this app is exposed on the internet.
// Plain JavaScript so svelte-check does not need the build output to exist.
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign as signData } from 'node:crypto';
import { test } from 'node:test';
import { Server } from '../.svelte-kit/output/server/index.js';
import { manifest } from '../.svelte-kit/output/server/manifest.js';
import { sealPayload, unsealPayload } from '../src/lib/server/oauth.ts';

const secret = 'local-test-session-secret-not-for-production';
const origin = 'https://guestbook.example.test';
const fetchRequests = [];

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const publicJWK = {
	...publicKey.export({ format: 'jwk' }),
	kid: 'test-key-1',
	use: 'sig',
	alg: 'RS256'
};

// Amp signs preview viewers with a key of its own, published at its own URL.
const previewKeys = generateKeyPairSync('rsa', { modulusLength: 2048 });
const previewJWK = { ...publicJWK, ...previewKeys.publicKey.export({ format: 'jwk' }) };

function signIDToken(claims, key = privateKey) {
	const header = Buffer.from(
		JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: publicJWK.kid })
	).toString('base64url');
	const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
	const signature = signData(
		'RSA-SHA256',
		Buffer.from(`${header}.${payload}`, 'ascii'),
		key
	).toString('base64url');
	return `${header}.${payload}.${signature}`;
}

const providers = {
	workos: {
		clientID: 'client_workos_test',
		clientSecret: 'test-workos-secret',
		issuer: 'https://auth.ampcode.com',
		authorizationURL: 'https://auth.ampcode.com/oauth2/authorize',
		tokenURL: 'https://auth.ampcode.com/oauth2/token',
		jwksURL: 'https://auth.ampcode.com/oauth2/jwks'
	},
	amp: {
		clientID: 'amp_client_test',
		clientSecret: 'amp_cs_test_secret',
		issuer: 'https://ampcode.com/oauth',
		authorizationURL: 'https://ampcode.com/oauth/authorize',
		tokenURL: 'https://ampcode.com/oauth/token',
		jwksURL: 'https://ampcode.com/oauth/jwks'
	}
};

function envFor(provider, overrides = {}) {
	return {
		NODE_ENV: 'production',
		DATABASE_PATH: ':memory:',
		AMP_DEPLOYMENT_URL: `${origin}/`,
		AMP_OAUTH_CLIENT_ID: provider.clientID,
		AMP_OAUTH_CLIENT_SECRET: provider.clientSecret,
		AMP_OAUTH_ISSUER: provider.issuer,
		APP_SESSION_SECRET: secret,
		...overrides
	};
}

let activeTokenResponse = null;

globalThis.fetch = async (input, init) => {
	const url = String(input instanceof Request ? input.url : input);
	const headers = new Headers(init?.headers);
	const body = init?.body ? String(init.body) : null;
	fetchRequests.push({ url, authorization: headers.get('authorization'), body });
	for (const provider of Object.values(providers)) {
		if (url === `${provider.issuer}/.well-known/openid-configuration`) {
			return Response.json({
				issuer: provider.issuer,
				authorization_endpoint: provider.authorizationURL,
				token_endpoint: provider.tokenURL,
				jwks_uri: provider.jwksURL
			});
		}
	}
	if (url === 'https://bad-issuer.example.test/.well-known/openid-configuration') {
		return Response.json({
			issuer: 'https://other.example.test',
			authorization_endpoint: 'https://bad-issuer.example.test/authorize',
			token_endpoint: 'https://bad-issuer.example.test/token',
			jwks_uri: 'https://bad-issuer.example.test/jwks'
		});
	}
	if (url === `${providers.amp.issuer}/preview-jwks`) {
		return Response.json({ keys: [previewJWK] });
	}
	if (url.endsWith('/jwks')) {
		return Response.json({ keys: [publicJWK] });
	}
	if (url.endsWith('/token') && activeTokenResponse) {
		return Response.json(activeTokenResponse);
	}
	return Response.json({}, { status: 404 });
};

const server = new Server(manifest);
await server.init({ env: envFor(providers.workos) });

function request(path, options = {}) {
	// Browsers send `accept: text/html`; without it SvelteKit answers form posts with JSON.
	const headers = new Headers(options.headers);
	if (!headers.has('accept')) headers.set('accept', 'text/html');
	return server.respond(new Request(`${origin}${path}`, { ...options, headers }), {
		getClientAddress: () => '127.0.0.1'
	});
}

function sessionCookie(id = 'user_owner', name = 'Test Owner') {
	return `app_session=${sealPayload(
		{
			version: 1,
			user: { id, displayName: name, email: null },
			tokens: { accessToken: `token-for-${id}`, refreshToken: null, expiresAt: Date.now() + 3_600_000 },
			expiresAt: Date.now() + 60_000
		},
		secret
	)}`;
}

test('anonymous requests reach only the public routes without OIDC discovery at startup', async () => {
	const home = await request('/');
	assert.equal(home.status, 303);
	assert.equal(home.headers.get('location'), '/login?next=%2F');
	assert.equal((await request('/health')).status, 200);
	const login = await (await request('/login')).text();
	assert.match(login, /Sign in with Amp/);
	assert.equal((await request('/api/anything')).status, 401);
	assert.equal(fetchRequests.length, 0, 'no Amp or OIDC discovery call before sign-in');
});

for (const [label, provider] of Object.entries(providers)) {
	test(`sign-in and callback work end to end via OIDC discovery for ${label}-hosted clients`, async () => {
		await server.init({ env: envFor(provider) });
		const before = fetchRequests.length;

		const response = await request('/auth/signin?returnTo=//evil.example');
		assert.equal(response.status, 302);
		const target = new URL(response.headers.get('location'));
		assert.equal(target.origin + target.pathname, provider.authorizationURL);
		assert.equal(target.searchParams.get('client_id'), provider.clientID);
		assert.equal(target.searchParams.get('redirect_uri'), `${origin}/auth/callback`);
		assert.equal(target.searchParams.get('resource'), 'https://ampcode.com/api/v2');
		assert.equal(target.searchParams.get('scope'), 'openid profile email offline_access');
		assert.equal(target.searchParams.get('code_challenge_method'), 'S256');
		assert.equal(target.searchParams.has('client_secret'), false);
		const setCookie = response.headers.get('set-cookie');
		assert.match(setCookie, /HttpOnly/);
		assert.match(setCookie, /Secure/);
		const oauthCookie = setCookie.match(/app_oauth=([^;]+)/)[1];
		const transaction = unsealPayload(oauthCookie, secret);
		assert.equal(transaction.returnTo, '/', 'open redirect target is replaced');
		assert.equal(transaction.state, target.searchParams.get('state'));
		assert.equal(transaction.nonce, target.searchParams.get('nonce'));

		const nowSeconds = Math.floor(Date.now() / 1000);
		activeTokenResponse = {
			access_token: `${label}-access-token`,
			refresh_token: `${label}-refresh-token`,
			token_type: 'Bearer',
			expires_in: 3600,
			id_token: signIDToken({
				iss: provider.issuer,
				aud: provider.clientID,
				sub: `user_${label}`,
				name: `${label} User`,
				email: `${label}@example.test`,
				nonce: transaction.nonce,
				iat: nowSeconds,
				exp: nowSeconds + 3600
			})
		};

		const callback = await request(
			`/auth/callback?state=${encodeURIComponent(transaction.state)}&code=test-code`,
			{ headers: { cookie: `app_oauth=${oauthCookie}` } }
		);
		assert.equal(callback.status, 303);
		assert.equal(callback.headers.get('location'), '/');
		const sessionSetCookie = callback.headers.get('set-cookie');
		const sessionValue = sessionSetCookie.match(/app_session=([^;]+)/)?.[1];
		assert.ok(sessionValue, 'sets session cookie');

		// Discovery ran once on /auth/signin and was reused from cache on /auth/callback.
		const providerCalls = fetchRequests.slice(before);
		assert.deepEqual(
			providerCalls.map((call) => call.url),
			[
				`${provider.issuer}/.well-known/openid-configuration`,
				provider.tokenURL,
				provider.jwksURL
			]
		);

		const home = await (
			await request('/', { headers: { cookie: `app_session=${sessionValue}` } })
		).text();
		assert.match(home, new RegExp(`Signed in as ${label} User`));

		// Reject an ID token whose issuer belongs to the other provider.
		const wrongIssuer =
			provider.issuer === providers.amp.issuer ? providers.workos.issuer : providers.amp.issuer;
		activeTokenResponse = {
			...activeTokenResponse,
			id_token: signIDToken({
				iss: wrongIssuer,
				aud: provider.clientID,
				sub: `user_${label}`,
				nonce: transaction.nonce,
				iat: nowSeconds,
				exp: nowSeconds + 3600
			})
		};
		const rejected = await request(
			`/auth/callback?state=${encodeURIComponent(transaction.state)}&code=test-code`,
			{ headers: { cookie: `app_oauth=${oauthCookie}` } }
		);
		assert.equal(rejected.status, 303);
		assert.match(rejected.headers.get('location'), /auth_error=oauth_failed/);
		activeTokenResponse = null;
	});
}

test('omitting AMP_OAUTH_ISSUER infers the issuer from the client ID prefix', async () => {
	for (const provider of Object.values(providers)) {
		await server.init({ env: envFor(provider, { AMP_OAUTH_ISSUER: '' }) });
		const response = await request('/auth/signin');
		assert.equal(response.status, 302);
		const target = new URL(response.headers.get('location'));
		assert.equal(target.origin + target.pathname, provider.authorizationURL);
	}
	await server.init({ env: envFor(providers.workos) });
});

test('sign-in refuses malformed AMP_OAUTH_ISSUER and handles mismatched discovery issuer', async () => {
	await server.init({
		env: envFor(providers.amp, { AMP_OAUTH_ISSUER: 'https://ampcode.com/oauth/' })
	});
	assert.equal((await request('/auth/signin')).status, 503);

	await server.init({
		env: envFor(providers.amp, { AMP_OAUTH_ISSUER: 'http://ampcode.com/oauth' })
	});
	assert.equal((await request('/auth/signin')).status, 503);

	await server.init({
		env: envFor(providers.amp, { AMP_OAUTH_ISSUER: 'https://bad-issuer.example.test' })
	});
	const mismatched = await request('/auth/signin');
	assert.equal(mismatched.status, 303);
	assert.match(mismatched.headers.get('location'), /auth_error=oauth_failed/);

	await server.init({ env: envFor(providers.workos) });
});

test('callback rejects a missing or mismatched state without calling Amp', async () => {
	const before = fetchRequests.length;
	const cookie = `app_oauth=${sealPayload(
		{ state: 'right', nonce: 'n', codeVerifier: 'v'.repeat(43), returnTo: '/', expiresAt: Date.now() + 60_000 },
		secret
	)}`;
	for (const headers of [{}, { cookie }]) {
		const response = await request('/auth/callback?state=wrong&code=abc', { headers });
		assert.equal(response.status, 303);
		assert.match(response.headers.get('location'), /auth_error=invalid_state/);
	}
	assert.equal(fetchRequests.length, before);
});

test('a signed-in user sees the guestbook', async () => {
	const page = await (await request('/', { headers: { cookie: sessionCookie() } })).text();
	assert.match(page, /Signed in as Test Owner/);
});

test('posting and deleting notes is scoped to the signed-in user', async () => {
	const post = (cookie, body) =>
		request('/?/post', {
			method: 'POST',
			headers: { cookie, origin, 'content-type': 'application/x-www-form-urlencoded' },
			body: new URLSearchParams({ body })
		});
	assert.equal((await post(sessionCookie('user_a', 'Alice'), 'hello from alice')).status, 200);
	assert.equal((await post(sessionCookie('user_a', 'Alice'), '   ')).status, 400);
	assert.equal((await post(sessionCookie('user_a', 'Alice'), 'x'.repeat(501))).status, 400);

	const page = await (await request('/', { headers: { cookie: sessionCookie('user_b', 'Bob') } })).text();
	assert.match(page, /hello from alice/);
	assert.doesNotMatch(page, />Delete</, 'Bob cannot delete Alice’s note');
	const id = page.match(/name="id" value="(\d+)"/)?.[1] ?? page.match(/\bid:(\d+)/)[1];

	const del = (cookie) =>
		request('/?/delete', {
			method: 'POST',
			headers: { cookie, origin, 'content-type': 'application/x-www-form-urlencoded' },
			body: new URLSearchParams({ id: String(id) })
		});
	assert.equal((await del(sessionCookie('user_b', 'Bob'))).status, 404);
	assert.equal((await del(sessionCookie('user_a', 'Alice'))).status, 200);
	const after = await (await request('/', { headers: { cookie: sessionCookie('user_a', 'Alice') } })).text();
	assert.doesNotMatch(after, /hello from alice/);
});

test('the rail preview page is public but its data needs a viewer signed by Amp', async () => {
	assert.match(await (await request('/login')).text(), /name="amp-preview" content="v1; enabled; iframe"/);
	const redirected = await request('/?amp-preview=dark');
	assert.equal(redirected.headers.get('location'), '/amp-preview?amp-preview=dark');
	const page = await (await request('/amp-preview?amp-preview=dark')).text();
	assert.doesNotMatch(page, /hello from/);

	for (const provider of Object.values(providers)) {
		// Amp signs the viewer with its own issuer, whichever provider hosts the client.
		await server.init({ env: envFor(provider, { APP_ALLOWED_USER_IDS: 'user_allowed' }) });
		const iat = Math.floor(Date.now() / 1000);
		const preview = (overrides = {}, key = previewKeys.privateKey) =>
			request('/api/amp-preview', {
				headers: {
					'x-amp-preview-viewer': signIDToken({
						iss: providers.amp.issuer,
						aud: `${origin}/api/amp-preview`,
						client_id: provider.clientID,
						purpose: 'amp-preview',
						sub: 'user_allowed',
						iat,
						exp: iat + 30,
						...overrides
					}, key)
				}
			});
		const response = await preview();
		assert.equal(response.status, 200);
		assert.equal(typeof (await response.json()).count, 'number');
		assert.equal((await preview({ sub: 'user_other' })).status, 403);
		assert.equal((await preview({}, privateKey)).status, 401, 'signed with the sign-in key');
		for (const overrides of [
			{ iss: 'https://other.example.test/oauth' },
			{ aud: 'https://other.example.test/api/amp-preview' },
			{ aud: provider.clientID },
			{ client_id: 'other' },
			{ purpose: 'other' },
			{ iat: iat - 60, exp: iat - 30 },
			{ iat: iat + 60, exp: iat + 90 },
			{ exp: iat + 3600 }
		]) {
			assert.equal((await preview(overrides)).status, 401, JSON.stringify(overrides));
		}
	}
	await server.init({ env: envFor(providers.workos) });
	const cookieOnly = await request('/api/amp-preview', { headers: { cookie: sessionCookie() } });
	assert.equal(cookieOnly.status, 401);
});

test('form posts from another origin are rejected', async () => {
	const response = await request('/?/post', {
		method: 'POST',
		headers: {
			cookie: sessionCookie(),
			origin: 'https://attacker.example',
			'content-type': 'application/x-www-form-urlencoded'
		},
		body: new URLSearchParams({ body: 'csrf' })
	});
	assert.equal(response.status, 403);
});
