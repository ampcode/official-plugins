# Sign in with Amp

Sign in with Amp is optional and is not part of a deployment. It is an OAuth client owned by an Amp workspace. The starter in `template/` and the helper in `scripts/configure-sign-in.sh` sit next to `SKILL.md` in this skill's directory.

## Start a new app from the template

The template is a small SvelteKit guestbook with Sign in with Amp, a `node:sqlite` database, and a `.amp/box.yaml`. Copy it out of the skill directory, including dotfiles:

```sh
mkdir <dir> && cp -R "<skill-dir>/template/." <dir>/ && cd <dir>
git init -b main && pnpm install && pnpm check && pnpm test
```

`pnpm test` builds the app and runs `tests/*.test.mjs` against the production build with a mocked Amp. All tests must pass before a deploy. Commit `pnpm-lock.yaml` whenever it changes; the deploy builds with `--frozen-lockfile`.

| Path | Role |
| --- | --- |
| `src/lib/server/oauth.ts`, `auth.ts`, `src/routes/auth/*` | Sign in with Amp: lazy cached OIDC discovery, PKCE, verified RS256 ID token, sealed HttpOnly cookies, refresh |
| `src/hooks.server.ts` | Requires a session except for `/login`, `/health`, and `/auth/*`; blocks cross-origin form posts |
| `src/lib/server/db.ts` | SQLite at `$AMP_DEPLOYMENT_DATA_DIRECTORY/app.sqlite`, schema created on start |
| `src/routes/amp-preview/`, `src/routes/api/amp-preview/`, `src/lib/server/preview.ts` | Live preview in Amp's navigation rail; see `reference/previews.md` |
| `.amp/box.yaml` | Build command and `web` service |
| `tests/app.test.mjs` | Anonymous routing, OIDC discovery for both providers, callback state check, per-user notes, preview viewer checks, CSRF |

Then:

1. Rename the app: `"name"` in `package.json`, the `<title>` and `<h1>` in `src/routes/+page.svelte` and `src/routes/login/+page.svelte`, and the heading in `README.md`. Keep the auth and database modules, and make `src/routes/amp-preview/` and `src/routes/api/amp-preview/` show what matters in this app.
2. Commit, give the repository an HTTPS remote, and push. For a new repository, `amp projects create --push` creates an Amp-hosted repository and an Amp project for it. Run `amp projects create --help` to choose the ownership options.
3. Run the first deploy as described in `SKILL.md`. Without credentials the app still starts: `/health` returns `{"ok":true}`, `/` redirects to `/login`, and the login page says Sign in with Amp is not configured yet.

## Register Sign in with Amp

Creating a Sign in with Amp client needs workspace admin in the workspace that will own the client. If the user is not an admin of any workspace, stop and tell them; use "Manual credentials" only with a client someone else created. Amp-hosted clients allow only current members of the owning workspace to sign in; WorkOS-hosted clients let any Amp account sign in (though `/api/v2` still refuses non-members).

External API OAuth clients may be hosted by WorkOS (`https://auth.ampcode.com`) or by Amp's own OAuth provider (`https://ampcode.com/oauth`). When setting up a new app or switching an app to a different client, configure it from the client's `issuer` returned by `manage_amp oauth_clients` or `amp oauth-clients` rather than assuming one provider. The template resolves `authorization_endpoint`, `token_endpoint`, and `jwks_uri` lazily from `${issuer}/.well-known/openid-configuration` on the first OAuth request and caches them in memory (no startup call and no background polling). If `AMP_OAUTH_ISSUER` is omitted, the template falls back to the production issuer implied by the `AMP_OAUTH_CLIENT_ID` prefix (`amp_client_` for Amp, otherwise WorkOS).

The template uses four deployment variables: `AMP_OAUTH_CLIENT_ID` (env), `AMP_OAUTH_ISSUER` (env), `AMP_OAUTH_CLIENT_SECRET` (secret), and `APP_SESSION_SECRET` (secret, at least 32 random characters). The redirect URI is the deployment's `url` from `amp boxes deployments` plus `/auth/callback`, which is `https://<deployment>--<namespace>.onamp.dev/auth/callback` unless the deployment has a custom domain. Never print, log, or paste the client secret; Amp cannot show it again.

### In an orb

Amp refuses `amp oauth-clients create` and `amp secrets set` in an orb, so the script below fails there. After the first deploy, use `manage_amp`:

1. Topic `oauth_clients`, operation `create`, with `workspace`, `name` (the deployment name works), `redirect_uris` (a list holding the redirect URI), `box` (`<namespace>/<box>`), and `deployment`. When the app calls the Amp API for the signed-in user, also pass `scopes`, such as `["amp.api:workspace.members:read"]` to list the workspace's members; the template needs none. The user approves in a dialog. It creates a server-side client, stores `AMP_OAUTH_CLIENT_ID` and `AMP_OAUTH_ISSUER` (env) and `AMP_OAUTH_CLIENT_SECRET` (secret) on the deployment, and returns the client with its `issuer`, `endpoints`, and `resource` (never the secret).
2. Topic `secrets`, operation `set`, with `scope: box`, the same `box` and `deployment`, `name: APP_SESSION_SECRET`, and a random value you generate as `generated_value` (for example from `openssl rand -base64 48`).
3. Topic `secrets`, operation `list`, and topic `environment_variables`, operation `list`, with the same scope fields, to check that all four names are there. Then redeploy with `amp boxes deploy`.

If `create` reports that it created the client but could not store a value, do not create a second client; follow the instructions in its error. In a multiplayer thread, these steps work only for a Box and a client owned by the thread's workspace, and the thread owner or a workspace admin must allow each call in a dialog, so tell the user to expect those dialogs. For anything else, tell the user to run these steps from their own thread that is not multiplayer, or to use "Manual credentials".

### On the user's own machine

Run:

```sh
bash "<skill-dir>/scripts/configure-sign-in.sh" <namespace>/<box> <deployment> <workspace>
```

The script checks that the deployment exists, creates the client, and stores the four variables, with a generated `APP_SESSION_SECRET`. It prints the client ID, issuer, redirect URI, and manage URL, and never prints the secret. For a deployment with a custom domain, pass its `url` from `amp boxes deployments` as a fourth argument. If the script fails after it created the client, do not create a second client; finish with "Manual credentials".

Check `amp secrets list --box <namespace>/<box> --deployment <deployment>` shows all four names, then redeploy with `amp boxes deploy` so the service receives them.

### Manual credentials (or connecting an existing client)

Create a new client at `https://ampcode.com/workspaces/<workspace>/applications` (server-side web app, redirect URI exactly `<deployment url>/auth/callback`, using the `url` from `amp boxes deployments`), or reuse an existing one. Look up its exact issuer (and endpoints, if a custom app needs them directly) first:

- In an orb: `manage_amp` topic `oauth_clients`, operation `get`, with `client` (its UUID ID or OAuth `clientID`, such as `client_...` or `amp_client_...`) and `workspace`.
- On the user's own machine: `amp oauth-clients get <id-or-client-id> --workspace <workspace>` (add `--json` for JSON).

Store values from files or standard input so secrets never appear in a command line or transcript:

```sh
printf '%s' '<client id>' | amp secrets set AMP_OAUTH_CLIENT_ID --box <namespace>/<box> --deployment <deployment> --env --data-file -
printf '%s' '<issuer>' | amp secrets set AMP_OAUTH_ISSUER --box <namespace>/<box> --deployment <deployment> --env --data-file -
amp secrets set AMP_OAUTH_CLIENT_SECRET --box <namespace>/<box> --deployment <deployment> --secret --data-file <file>
head -c 48 /dev/urandom | base64 | tr -d '\n' | amp secrets set APP_SESSION_SECRET --box <namespace>/<box> --deployment <deployment> --secret --data-file -
```

These commands run only on the user's own machine. In an orb, store `AMP_OAUTH_CLIENT_ID` and `AMP_OAUTH_ISSUER` with `manage_amp` topic `environment_variables`, operation `set`, and the secrets with topic `secrets`, operation `set`, each with `scope: box`, `box`, and `deployment`. For the client secret, omit `generated_value` so the user enters it in a masked dialog.

### Existing apps and changed URLs

- Leave an existing working Box app's auth code and env vars alone unless the user asks to change auth or switch it to a different OAuth client. An existing WorkOS app with hardcoded `https://auth.ampcode.com` URLs continues working without adding `AMP_OAUTH_ISSUER`.
- When adding Sign in with Amp to an app not built from the template, use `template/src/lib/server/oauth.ts` and `config.ts` as the reference: configure the client's `issuer` from `manage_amp oauth_clients` or `amp oauth-clients` and discover endpoints from `${issuer}/.well-known/openid-configuration` (or use the explicit `endpoints` returned by `manage_amp oauth_clients` / `amp oauth-clients`), use PKCE with S256, request scopes `openid profile email offline_access` plus any Amp API scopes the client has (such as `amp.api:workspace.members:read`), and send `resource=https://ampcode.com/api/v2`. Amp accepts the access token only when that resource was requested. Verify the ID token against the client's issuer and JWKS, keep tokens on the server, and refresh them.
- To add Amp API scopes to an existing client, use `manage_amp` topic `oauth_clients`, operation `update`, with `workspace`, `client`, and `scopes`, which replaces the whole list; then have the app request the new scopes, and users sign in again to grant them.
- The redirect URI must match the deployment URL exactly. A new deployment name, Box, or custom domain changes the URL; the `onamp.dev` URL of a deployment with a custom domain redirects to it, so register only the custom one. Update the client with `manage_amp` topic `oauth_clients`, operation `update`, with `workspace`, `client` (its ID or client ID), and `redirect_uris`; on the user's own machine, `amp oauth-clients edit <id> --workspace <workspace> --redirect-uri <uri>` does the same. Both replace the whole list, so include every URI to keep. To inspect an existing client's issuer, OAuth endpoints, scopes, and redirect URIs, use `manage_amp` topic `oauth_clients`, operation `get` (or `list`), or `amp oauth-clients get <id-or-client-id> --workspace <workspace>` (or `amp oauth-clients list --workspace <workspace> --json`), or the workspace's applications page at `https://ampcode.com/workspaces/<workspace>/applications`.
- For local development, copy `.env.example` to `.env`, fill in the client ID, secret, and issuer from `amp oauth-clients get`, and add `http://localhost:3000/auth/callback` as an additional redirect URI on the same client. Keep the production URI first.
- Undeploying or deleting a Box does not delete the OAuth client.

### Verify sign-in

First check what you can without the user's session. Request `<deployment-url>/auth/signin` without a session (`curl -sI`) and confirm the `Location` header goes to the client's `authorizationURL` from `manage_amp oauth_clients` or `amp oauth-clients get` (for example, `https://ampcode.com/oauth/authorize` for an Amp-hosted client or `https://auth.ampcode.com/oauth2/authorize` for a WorkOS-hosted client) with the registered `client_id`, the `redirect_uri` registered on that client, and `resource=https://ampcode.com/api/v2`. Confirm `amp secrets list --box <namespace>/<box> --deployment <deployment>` shows all four variable names. Then ask the user to open the deployment URL, click "Sign in with Amp", approve the consent screen, and confirm they land back on the app signed in. Only a browser with the user's own Amp session can do this; do not try it with the agent's credentials.
