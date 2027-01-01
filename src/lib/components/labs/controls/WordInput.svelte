<!-- A field for a word that has room for only so many letters. -->
<script lang="ts" module>
	/** Set once a first field is live. Later ones come with the page, not before it. */
	let live = false;
</script>

<script lang="ts">
	import { onMount, tick, untrack } from 'svelte';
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
	const find = () => document.querySelector<HTMLInputElement>(`#${id}`);
	const field = browser && !live ? untrack(find) : null;
	const early = field && field.value !== field.defaultValue ? field.value : null;
	onMount(() => void (live = true));
	if (early !== null)
		// Once the address has been heard, whose word is older. By then another field may be here, if
		// the visitor has also chosen another medium.
		tick().then(() => {
			const now = find();
			if (!now) return;
			now.value = clip(early, maxlength);
			now.dispatchEvent(new Event('input', { bubbles: true }));
		});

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
