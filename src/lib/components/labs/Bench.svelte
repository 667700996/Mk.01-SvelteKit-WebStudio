<!--
	The bench: one word, and what this visit has made of it so far. Every medium
	is a lab, and the labs that check their work leave here what the check found.
-->
<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { fragment } from './address';
	import WordInput from './controls/WordInput.svelte';
	import { madeOf, newestWord } from './made.svelte';
	import { followWord, giveWord, lastWord, leaveWord, linkTo, media } from './word';

	/** The names of the labs, by slug. */
	let { labs }: { labs: Record<string, string> } = $props();

	const makes: Record<(typeof media)[number]['name'], string> = {
		Light: 'A pane of glass that throws the word on a table',
		Shadow: 'A solid with the word for a shadow, and two more words from other sides',
		Ink: 'The pushes that make a fluid write it',
		Particles: 'A swarm on springs. Nothing is worked out here, so nothing is checked',
		Marbles: 'A gas that comes together as the word, by the laws of motion alone',
		Drums: 'A drum skin on the outline of each letter',
		Sound: 'A sound that looks like the word when it is drawn',
		Bone: 'The least bone that holds a weight on the letters',
		Machine: 'Three cams, two arms and a pen: turn the crank, and it writes',
		Paper: 'A sheet folded so that one straight cut frees every letter',
		Cells: 'Letters that grow from one cell each, and heal',
		Life: 'What it came from in the Game of Life, a few generations back',
		Chemistry: 'A pattern that grows from the outline. It has no goal to be checked against'
	};
	const checked = media.filter(({ name }) => name !== 'Particles' && name !== 'Chemistry');

	let word = $state(newestWord() || 'LIGHT');
	// The links hold the word, and there is no word to hold before the page is live.
	let live = $state(false);
	onMount(() => void (live = true));
	followWord((next) => (word = next));
	onDestroy(leaveWord);

	const done = $derived(checked.filter(({ name }) => madeOf(name, word)).length);
	const plain = (text: string) => text.normalize('NFC').replace(/\s/g, '');
</script>

<section class="wrap bench" aria-labelledby="bench-title">
	<div class="ask">
		<h2 id="bench-title" class="h3">One word, thirteen ways to make it</h2>
		<label class="sr-only" for="bench-word">Word</label>
		<WordInput
			id="bench-word"
			value={word}
			maxlength={12}
			ontyped={(typed) => {
				word = typed;
				giveWord(typed, 250);
			}}
		/>
		<p class="label tabular" aria-live="polite">{done} of {checked.length} checked</p>
		<p class="note">
			Take it from lab to lab. Eleven of them check what they made, and leave here what the check
			found, until the page is reloaded. Nine Points, Sense Grid and Quantum Docs take no word:
			they work on points, on edits and on formulas.
		</p>
		<p class="note">
			Or have six of them pass it on, each from the picture that the one before it made. Or hang
			it on the wall as six posters, none of which shows it.
		</p>
		<div class="further">
			{#each [['Pass it on', '/labs/relay'], ['Make posters', '/labs/pieces']] as [does, href] (href)}
				<a
					class="button button--quiet"
					href={live ? `${href}${fragment({ word: word.trim() || undefined })}` : href}>{does}</a
				>
			{/each}
		</div>

	</div>
	<ul role="list">
		{#each media as medium (medium.name)}
			{@const piece = madeOf(medium.name, word)}
			<li class:done={piece}>
				<a href={live ? linkTo(medium, word && (lastWord() || word)) : `/labs/${medium.slug}`}>
					<span class="name">{medium.name}<span class="lab">{labs[medium.slug]}</span></span>
					<span class="makes">
						{makes[medium.name]}{#if piece}<span class="said"
								>{plain(piece.word) === plain(word) ? '' : `“${piece.word}”: `}{piece.said}.</span
							>{/if}
					</span>
					<span class="arrow" aria-hidden="true">→</span>
				</a>
			</li>
		{/each}
	</ul>
</section>

<style>
	.bench {
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
		gap: var(--space-7) var(--gutter);
		margin-bottom: var(--space-9);
	}

	h2 {
		margin-bottom: var(--space-4);
	}

	.ask .label {
		margin-top: var(--space-3);
	}

	.note {
		margin-top: var(--space-4);
		max-width: 30em;
		color: var(--fg-2);
		font-size: var(--text-small);
	}

	.further {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-top: var(--space-4);
	}

	li {
		border-top: var(--hairline) solid var(--line);
	}

	li:last-child {
		border-bottom: var(--hairline) solid var(--line);
	}

	li a {
		display: grid;
		grid-template-columns: 9rem 1fr auto;
		gap: var(--space-4);
		align-items: baseline;
		padding-block: var(--space-3);
	}

	.name {
		font-weight: 560;
	}

	.lab {
		display: block;
		color: var(--fg-2);
		font-size: 0.8125rem;
		font-weight: 400;
	}

	.makes {
		color: var(--fg-2);
		font-size: var(--text-small);
	}

	.said {
		display: block;
		margin-top: var(--space-1);
		color: var(--fg);
	}

	.said::before {
		content: '';
		display: inline-block;
		width: 7px;
		height: 7px;
		margin-right: var(--space-2);
		border-radius: 50%;
		background: var(--accent);
	}

	a:hover .arrow {
		color: var(--accent);
	}

	@media (max-width: 63.99rem) {
		.bench {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 47.99rem) {
		li a {
			grid-template-columns: 6.5rem 1fr auto;
			gap: var(--space-3);
		}
	}
</style>
