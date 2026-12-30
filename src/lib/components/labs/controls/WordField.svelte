<!--
	The one thing you say to a lab: a word. A field for up to eight letters,
	a few suggestions under it, and room for a line about what it does.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		id,
		label = 'Word',
		value,
		words,
		maxlength = 8,
		onword,
		children
	}: {
		id: string;
		label?: string;
		value: string;
		words: readonly string[];
		maxlength?: number;
		/** A word, and how long to wait for more letters before taking it seriously. */
		onword: (word: string, delay: number) => void;
		children?: Snippet;
	} = $props();

	/** Letters as people count them: maxlength would cut an accent or an emoji in two. */
	const letters = new Intl.Segmenter();
	function typed(event: Event & { currentTarget: HTMLInputElement }) {
		const all = [...letters.segment(event.currentTarget.value)];
		const word = all.slice(0, maxlength).map(({ segment }) => segment).join('');
		if (all.length > maxlength) event.currentTarget.value = word;
		onword(word, 250);
	}
</script>

<div>
	<label class="field-label" for={id}>{label}</label>
	<input
		{id}
		class="text"
		{value}
		oninput={typed}
		autocomplete="off"
		spellcheck="false"
	/>
	<div class="words" role="group" aria-label="Suggestions">
		{#each words as word (word)}
			<button
				type="button"
				class="chip"
				aria-pressed={value.trim() === word}
				onclick={() => onword(word, 0)}>{word}</button
			>
		{/each}
	</div>
	{#if children}<p class="note">{@render children()}</p>{/if}
</div>

<style>
	.field-label {
		display: block;
		margin-bottom: var(--space-2);
		font-size: var(--text-small);
		font-weight: 520;
	}

	.text {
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

	.text:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.words {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		margin-top: var(--space-3);
	}

	.chip {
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

	.chip:hover,
	.chip[aria-pressed='true'] {
		border-color: var(--fg);
		color: var(--fg);
	}

	.note {
		margin-top: var(--space-3);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}
</style>
