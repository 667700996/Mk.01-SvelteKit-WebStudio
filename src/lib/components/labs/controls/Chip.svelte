<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		pressed,
		onclick,
		children
	}: { pressed: boolean; onclick: () => void; children: Snippet } = $props();
</script>

<button type="button" aria-pressed={pressed} {onclick}>{@render children()}</button>

<style>
	button {
		min-height: 2rem;
		padding: 2px var(--space-3);
		border: var(--hairline) solid var(--line);
		border-radius: 999px;
		background: none;
		color: var(--fg-2);
		font-size: 0.75rem;
		transition:
			border-color var(--duration-2) var(--ease-out),
			color var(--duration-2) var(--ease-out);
	}

	button:hover,
	button[aria-pressed='true'] {
		border-color: var(--fg);
		color: var(--fg);
	}

	@media (pointer: coarse) {
		button {
			min-height: 2.25rem;
		}
	}

	@media (forced-colors: active) {
		button[aria-pressed='true'] {
			border-color: Highlight;
			color: Highlight;
			forced-color-adjust: none;
		}
	}
</style>
