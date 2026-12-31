<!-- A field for a word that has room for only so many letters. -->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { browser } from '$app/environment';
	import { clip, fit } from '../word';

	let {
		id,
		value,
		maxlength = 8,
		small = false,
		ontyped
	}: {
		id: string;
		value: string;
		maxlength?: number;
		small?: boolean;
		ontyped: (word: string) => void;
	} = $props();

	// Typed before the page was live: hydration would put the old word back.
	const field = browser ? untrack(() => document.querySelector<HTMLInputElement>(`#${id}`)) : null;
	const early = field && field.value !== field.defaultValue ? field.value : '';
	// Once the address has been heard, whose word is older.
	onMount(() => void (early && queueMicrotask(() => ontyped(clip(early, maxlength)))));

	function typed(event: Event & { currentTarget: HTMLInputElement }) {
		const field = event.currentTarget;
		const { text, caret } = fit(field.value, field.selectionEnd ?? field.value.length, maxlength);
		if (text !== field.value) {
			// A syllable still being composed is left alone, and cut once it is done.
			if ((event as unknown as InputEvent).isComposing) return;
			field.value = text;
			field.setSelectionRange(caret, caret);
		}
		if (text !== value) ontyped(text);
	}
</script>

<input
	{id}
	class:small
	{value}
	oninput={typed}
	oncompositionend={typed}
	autocomplete="off"
	spellcheck="false"
/>

<style>
	input {
		width: 100%;
		padding: var(--space-2) var(--space-3);
		border: var(--hairline) solid var(--line-control);
		border-radius: var(--radius-m);
		background: var(--bg);
		color: var(--fg);
		font-size: 1.125rem;
		font-weight: 560;
		letter-spacing: -0.02em;
	}

	.small {
		font-size: 1rem;
	}

	input:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}
</style>
