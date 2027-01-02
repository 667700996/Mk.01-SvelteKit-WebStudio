<!--
	A button of the relay. One that can do nothing just now is not `disabled`: that would throw the focus
	away while the line is busy.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		off = false,
		pressed,
		label,
		large = false,
		onclick,
		children
	}: {
		off?: boolean;
		pressed?: boolean;
		label?: string;
		large?: boolean;
		onclick: (event: MouseEvent) => void;
		children: Snippet;
	} = $props();
</script>

<button
	type="button"
	class:large
	aria-disabled={off}
	aria-pressed={pressed}
	aria-label={label}
	onclick={(event) => off || onclick(event)}>{@render children()}</button
>

<style>
	button {
		min-height: 2rem;
		padding: 2px var(--space-3);
		border: var(--hairline) solid var(--line-strong);
		border-radius: 999px;
		background: none;
		color: var(--fg);
		font-size: 0.8125rem;
	}

	.large {
		min-height: 2.75rem;
		padding-inline: var(--space-4);
		font-size: var(--text-small);
	}

	button:hover:not([aria-disabled='true']),
	button[aria-pressed='true'] {
		border-color: var(--fg);
	}

	button[aria-pressed='true'] {
		background: var(--fg);
		color: var(--bg);
	}

	button[aria-disabled='true'] {
		opacity: 0.45;
		cursor: default;
	}

	@media (forced-colors: active) {
		button[aria-pressed='true'] {
			outline: 3px solid;
		}
	}
</style>
