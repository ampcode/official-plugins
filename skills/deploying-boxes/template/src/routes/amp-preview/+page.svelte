<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();

	interface Preview {
		count: number;
		latest: { userName: string; body: string }[];
	}
	let preview = $state<Preview | null>(null);
	let status = $state('Loading…');

	// Amp shows this page in a 384 × 240 frame without the app's cookies. The page asks the Amp
	// window for its data, and Amp fetches /api/amp-preview for the signed-in viewer.
	onMount(() => {
		function receive(event: MessageEvent) {
			if (
				event.source !== window.parent ||
				event.origin !== data.ampOrigin ||
				event.data?.type !== 'amp-preview-response'
			)
				return;
			preview = event.data.data;
			if (!preview) status = 'Open the app to sign in';
		}
		window.addEventListener('message', receive);
		if (data.clientID && window.parent !== window) {
			window.parent.postMessage(
				{ type: 'amp-preview-request', clientID: data.clientID },
				data.ampOrigin
			);
		} else {
			status = 'Open the app to sign in';
		}
		return () => window.removeEventListener('message', receive);
	});
</script>

<svelte:head><title>Guestbook</title></svelte:head>

<main class:dark={data.dark}>
	{#if preview}
		<p class="count"><strong>{preview.count}</strong> {preview.count === 1 ? 'note' : 'notes'}</p>
		{#each preview.latest as entry, index (index)}
			<p class="entry"><span>{entry.userName}</span> {entry.body}</p>
		{/each}
	{:else}
		<p class="status">{status}</p>
	{/if}
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		height: 100vh;
		padding: 1.25rem;
		overflow: hidden;
		background: var(--card);
	}
	main.dark {
		--card: #1c1917;
		--ink: #f5f5f4;
		--muted: #a8a29e;
		color: var(--ink);
		color-scheme: dark;
	}
	p {
		margin: 0;
	}
	.count strong {
		font-size: 2.5rem;
		line-height: 1;
	}
	.entry {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.entry span,
	.status {
		color: var(--muted);
	}
	.status {
		margin: auto;
	}
</style>
