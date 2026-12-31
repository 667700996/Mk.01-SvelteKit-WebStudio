<!--
	The one thing you say to a lab: a word. A field for it, a few suggestions, a
	line about what the lab does with it, and the way to the other labs that take
	a word. The word goes with you, and into the address, where a link can carry it.
-->
<script lang="ts">
	import { onDestroy, onMount, type Snippet, tick, untrack } from 'svelte';
	import { page } from '$app/state';
	import { turn } from '../address';
	import {
		clip,
		followWord,
		giveWord,
		lastWord,
		leaveWord,
		linkTo,
		media,
		saidOf,
		type Medium
	} from '../word';
	import Chip from './Chip.svelte';
	import WordInput from './WordInput.svelte';

	let {
		id,
		value,
		words,
		medium,
		maxlength = 8,
		aside = false,
		onword,
		more,
		children
	}: {
		id: string;
		value: string;
		words: readonly string[];
		/** What this lab makes of the word, by its name in `media`. */
		medium: Medium['name'];
		maxlength?: number;
		/** Set while the lab shows something else than the word. */
		aside?: boolean;
		/** A word, and how long to wait for more letters before taking it seriously. */
		onword: (word: string, delay: number) => void;
		/** More suggestions, which are not words. */
		more?: Snippet;
		children?: Snippet;
	} = $props();

	function take(word: string, delay: number) {
		onword(word, delay);
		giveWord(word, delay);
	}
	onDestroy(leaveWord);

	/** Shows as much of the word as there is room for, and leaves the rest of it to the next lab. */
	function hear(word: string) {
		const shown = clip(word, maxlength);
		if (shown !== value) onword(shown, 0);
	}
	followWord(hear);
	// Another medium of the same lab may still show a word of its own.
	$effect(() => {
		void medium;
		untrack(() => lastWord() && hear(lastWord()));
	});

	function go(event: MouseEvent, other: Medium) {
		// The router takes a link to the page it is on for one that leads nowhere.
		if (page.params.slug !== other.slug || event.metaKey || event.ctrlKey || event.shiftKey) return;
		event.preventDefault();
		turn(saidOf(other, lastWord() || value));
		// The lab may have put another panel in the place of this one, with the same links.
		tick().then(() => {
			if (document.activeElement === document.body)
				document.querySelector<HTMLElement>('.media [aria-current]')?.focus();
		});
	}

	// The links hold the word, and there is no word to hold before the page is live.
	let live = $state(false);
	onMount(() => void (live = true));
</script>

<div>
	<label class="field-label" for={id}>Word</label>
	<WordInput {id} {value} {maxlength} ontyped={(word) => take(word, 250)} />
	<div class="words" role="group" aria-label="Suggestions">
		{#each words as word (word)}
			<Chip pressed={!aside && value.trim() === word} onclick={() => take(word, 0)}>{word}</Chip>
		{/each}
		{@render more?.()}
	</div>
	{#if children}<p class="note">{@render children()}</p>{/if}
	<nav class="media" aria-label="The same word in">
		<span aria-hidden="true">Same word in</span>
		{#each media as other (other.name)}
			<a
				class="link"
				href={live ? linkTo(other, value && (lastWord() || value)) : `/labs/${other.slug}`}
				onclick={(event) => go(event, other)}
				aria-current={other.name === medium ? 'true' : undefined}>{other.name}</a
			>
		{/each}
	</nav>
</div>

<style>
	.field-label {
		display: block;
		margin-bottom: var(--space-2);
		font-size: var(--text-small);
		font-weight: 520;
	}

	.words {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		margin-top: var(--space-3);
	}

	.note {
		margin-top: var(--space-3);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.media {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-3);
		margin-top: var(--space-3);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.media [aria-current] {
		color: var(--fg-2);
		text-decoration: none;
		background: none;
	}
</style>
