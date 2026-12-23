# Live previews in the navigation rail

When someone pins the app in Amp's left rail and hovers over its icon, Amp loads the pinned URL in a 384 × 240 pixel frame with `amp-preview=light` or `amp-preview=dark` in the query. The public contract is at https://ampcode.com/docs/boxes#previews-in-the-rail.

## Every preview

1. Put `<meta name="amp-preview" content="v1; enabled; iframe" />` in the `<head>` of the HTML the server sends at the app's URL, not from a script. Amp looks for it without cookies and follows redirects on the same origin, so when signed-out visitors are redirected to a sign-in page, that page needs the tag too. An app-wide HTML template covers both.
2. When a request has the `amp-preview` query parameter, answer with a compact page made for the frame, before any redirect to sign in. Pick the one or two things the user would want to know without opening the app, such as the number of items waiting and the newest one, and show those large. Do not shrink the normal page. Leave out navigation, buttons, and forms, because the frame takes no input.
3. Follow the requested color scheme, fit 384 × 240 without scrolling, and cut off long text.
4. Amp reveals the frame on its `load` event, so the HTML must already contain the data or a loading state. Every hover loads it again, so keep it fast and free of side effects.
5. Allow Amp to frame the page: remove `X-Frame-Options` and any `frame-ancestors` rule that the app sets on it.

## Where the data comes from

- The app has no sign-in of its own, public or deployed with `--private`: render the data into the page. Amp has already signed the viewer in to a private app when the frame loads.
- The app uses Sign in with Amp: the frame does not have the app's session cookie, so the page holds no data and asks Amp for it, as described next.
- The app has another sign-in: show only what a signed-out visitor may see.

The `amp-preview` parameter says nothing about who is looking. Never return private data because it is present.

## Private data with Sign in with Amp

The template has all of this; copy these files into an app that is not built from it, and adapt them to its framework:

| Path in `template/` | Role |
| --- | --- |
| `src/hooks.server.ts` | Sends requests with `amp-preview` to `/amp-preview`, and lets that page and `/api/amp-preview` through without a session |
| `src/routes/amp-preview/` | The page in the frame: asks the Amp window for data with `postMessage` and draws the answer |
| `src/routes/api/amp-preview/+server.ts` | The data endpoint that Amp's servers call; checks the viewer against the app's access rules |
| `src/lib/server/preview.ts` | Verifies the signed viewer in `X-Amp-Preview-Viewer` |
| `src/lib/server/config.ts` (`previewIssuer`) | Amp's issuer, which signs the viewer also when WorkOS hosts the OAuth client. Its origin is the Amp window's origin |
| `tests/app.test.mjs` ("the rail preview page…") | Rejections that must hold: wrong issuer, audience, client, purpose, or lifetime, and users the app does not allow |

1. The page posts `{ type: 'amp-preview-request', clientID }` to `window.parent` at the Amp origin, and draws `event.data.data` from the `amp-preview-response` message, after checking `event.source` and `event.origin`. `null` means that the viewer has no access or has not signed in to the app yet; tell them to open the app.
2. Amp calls `GET /api/amp-preview` on the app with a JWT in `X-Amp-Preview-Viewer`. Verify the RS256 signature with the JWKS at `https://ampcode.com/oauth/preview-jwks`, and check all of: `iss` is `https://ampcode.com/oauth`, `aud` is the full URL of the endpoint on the app's public origin (from `AMP_DEPLOYMENT_URL`, not from the request's `Host`), `client_id` is the app's client ID, `purpose` is `amp-preview`, and `exp` is not past and at most 30 seconds after `iat`.
3. `sub` is the viewer's Amp user ID. Apply the same access rules as the app's pages, such as an allowlist, and return only the data of that user. Answer 401 or 403 otherwise.
4. Return only what the preview draws, as `application/json` of at most 64 KiB, within 10 seconds, without redirects.

The JWT is not a sign-in: never create a session from it, return it, log it, or accept it on another route. A session cookie does not authorize this endpoint either.

A workspace that requires its own Amp domain uses that domain instead of `https://ampcode.com` for the window's origin, `iss`, and the JWKS. An OAuth client that Amp hosts already has it in `AMP_OAUTH_ISSUER`. For a client whose issuer is `https://auth.ampcode.com`, set the domain in `previewIssuer`.

Amp sends the request only when the OAuth client has a redirect URI on the app's origin, the viewer has signed in to the app before, and the viewer, the client, and the Box belong to the same workspace. A personal Box counts when its owner is a member of that workspace.

## Verify

- `curl -sL <url> | grep amp-preview` shows the tag without cookies.
- Open `<url>/?amp-preview=light` and `<url>/?amp-preview=dark` in a 384 × 240 viewport, take a screenshot of each, and check that nothing scrolls or is cut off.
- For private data, run tests like the template's, and check that `curl -s -o /dev/null -w '%{http_code}' <url>/api/amp-preview` prints 401 and that the page's HTML holds no private data.

Only a signed-in user can see the finished preview: tell them to pin the app in the rail and hover over its icon.
