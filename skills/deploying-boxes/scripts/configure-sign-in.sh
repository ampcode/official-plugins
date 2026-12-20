#!/usr/bin/env bash
# Registers a Sign in with Amp client for a Box deployment and stores its credentials as
# deployment secrets, without the client secret ever reaching stdout, a log, or the transcript.
#
# Usage: configure-sign-in.sh <namespace>/<box> <deployment> <workspace> [<deployment URL>]
#   <workspace> is the Amp workspace that owns the OAuth client (its admins manage it).
#   <deployment URL> defaults to https://<deployment>--<namespace>.onamp.dev/.
#   The deployment must already exist: run the first `amp boxes deploy` before this script.
#   Run it on the user's own machine. In an orb, Amp refuses `amp oauth-clients create` and
#   `amp secrets set`; use manage_amp there, as reference/sign-in-with-amp.md describes.
#
# Sets deployment variables: AMP_OAUTH_CLIENT_ID and AMP_OAUTH_ISSUER (env),
# AMP_OAUTH_CLIENT_SECRET (secret), and APP_SESSION_SECRET (secret). Prints the client ID,
# issuer, redirect URI, and manage URL.
set -euo pipefail
umask 077

usage="usage: configure-sign-in.sh <namespace>/<box> <deployment> <workspace> [<deployment URL>]"
box="${1:?$usage}"
deployment="${2:?$usage}"
workspace="${3:?$usage}"
namespace="${box%%/*}"
if [[ -z "$namespace" || "$namespace" == "$box" || -z "${box#*/}" ]]; then
	echo "expected <namespace>/<box>, got: $box" >&2
	exit 2
fi
deployment_url="${4:-https://${deployment}--${namespace}.onamp.dev/}"
redirect_uri="${deployment_url%/}/auth/callback"

scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT

# Fail before creating a client if the deployment is missing or Boxes are not enabled.
if ! amp secrets list --box "$box" --deployment "$deployment" >/dev/null 2>"$scratch/stderr"; then
	echo "Cannot read secrets for deployment $deployment on $box. Deploy it first." >&2
	cat "$scratch/stderr" >&2
	exit 1
fi

amp oauth-clients create \
	--type server \
	--workspace "$workspace" \
	--name "$deployment" \
	--description "Sign in with Amp for ${deployment_url}" \
	--redirect-uri "$redirect_uri" >"$scratch/client.txt"

field() {
	sed -n "s/^$1: //p" "$scratch/client.txt" | head -n1
}

client_id="$(field 'Client ID')"
issuer="$(field 'Issuer')"
manage_url="$(field 'Manage')"
field 'Client Secret' | tr -d '\n' >"$scratch/secret"
if [[ -z "$client_id" || ! -s "$scratch/secret" ]] || grep -q '^none\|^not created' "$scratch/secret"; then
	echo "amp oauth-clients create did not return a client ID and secret:" >&2
	grep -v '^Client Secret:' "$scratch/client.txt" >&2
	exit 1
fi

# `amp secrets set` prints a "# Redeploy the Box" hint on stderr; keep stderr quiet unless it fails.
store() {
	if ! amp secrets set "$@" --box "$box" --deployment "$deployment" --data-file - \
		>/dev/null 2>"$scratch/stderr"; then
		cat "$scratch/stderr" >&2
		echo "The OAuth client $client_id was created. Do not create another; store the rest by hand." >&2
		exit 1
	fi
}
printf '%s' "$client_id" | store AMP_OAUTH_CLIENT_ID --env
store AMP_OAUTH_CLIENT_SECRET --secret <"$scratch/secret"
head -c 48 /dev/urandom | base64 | tr -d '\n' | store APP_SESSION_SECRET --secret

if [[ -z "$issuer" ]]; then
	# Older amp CLIs do not print `Issuer:`. For default production ampcode.com, infer it from the
	# client ID prefix; for custom AMP_URL environments, ask the user to update and set it.
	if [[ -z "${AMP_URL:-}" || "${AMP_URL%/}" == "https://ampcode.com" ]]; then
		if [[ "$client_id" == amp_client_* ]]; then
			issuer="https://ampcode.com/oauth"
		else
			issuer="https://auth.ampcode.com"
		fi
	else
		echo "The OAuth client $client_id was created and its client ID and secrets were stored, but this amp CLI did not return its issuer." >&2
		echo "Do not create another client. Run 'amp update', inspect it with 'amp oauth-clients get $client_id --workspace $workspace', and store AMP_OAUTH_ISSUER." >&2
		exit 1
	fi
fi
printf '%s' "$issuer" | store AMP_OAUTH_ISSUER --env

cat <<EOF
Configured Sign in with Amp for deployment $deployment on $box
Client ID:    $client_id
Issuer:       $issuer
Redirect URI: $redirect_uri
Manage:       $manage_url
Stored deployment variables: AMP_OAUTH_CLIENT_ID, AMP_OAUTH_ISSUER (env), AMP_OAUTH_CLIENT_SECRET (secret), APP_SESSION_SECRET (secret)
Redeploy to apply them: amp boxes deploy
EOF
