<!--
	The relay: six engines hand a word down a line. Each is given only the picture that the one
	before it made, and finds a cause for it. A reader who does not know the word looks on.
-->
<script lang="ts">
	import { onMount, tick } from 'svelte';
	import type { HandName } from '$lib/engine/relay/stations';
	import Chip from '../controls/Chip.svelte';
	import WordInput from '../controls/WordInput.svelte';
	import { onRepaint } from '../theme';
	import { followWord, giveWord, lastWord, leaveWord, linkTo } from '../word';
	import { Line, MOST } from './line.svelte';
	import Pill from './Pill.svelte';
	import Sheet from './Sheet.svelte';
	import Strip from './Strip.svelte';
	import { mediumOf, trades } from './trades';
	import Turn from './Turn.svelte';

	/** What is in the field. The line may still be at the word before. */
	let word = $state('LIGHT');
	const words = ['LIGHT', '2026', 'Hello', 'Quartz', 'BONES'];
	const line = new Line(Object.keys(trades) as HandName[]);

	let timer = 0;
	const later = (delay: number) => {
		clearTimeout(timer);
		timer = window.setTimeout(() => line.begin(word.trim()), delay);
	};
	followWord((next) => {
		word = next;
		if (line.ready) later(0);
	});

	/** Another number for every change of the colours of the page. */
	let theme = $state(0);
	let live = $state(false);
	onMount(() => {
		live = true;
		line.openUp().then((ready) => void (ready && line.begin(word.trim())));
		const stop = onRepaint(() => (theme += 1));
		return () => {
			clearTimeout(timer);
			leaveWord();
			line.destroy();
			stop();
		};
	});

	let moved = $state('');
	async function move(event: MouseEvent, at: number, by: -1 | 1) {
		const button = event.currentTarget as HTMLElement;
		const to = [...line.order];
		[to[at], to[at + by]] = [to[at + by], to[at]];
		line.change(to);
		moved = `${trades[to[at + by].hand].medium} is number ${at + by + 1} of ${to.length} now.`;
		// The row may have been taken out and put back on the way, and the focus with it.
		await tick();
		button.focus();
	}

	const verdict = $derived.by(() => {
		const { given, lap, printed, hands } = line;
		if (line.failed) return 'The relay stopped. Reload the page to try again.';
		if (!line.ready) return '';
		if (!word.trim() && !given) return 'Type a word to pass on.';
		if (!hands.length) return 'Nobody is left to pass it on.';
		if (!line.first || !line.done) return '';
		const many = lap === 1 ? '' : ` after ${lap} laps`;
		if (!line.readable)
			return `“${given}” has been passed on${many}. What is left of it is for you to say.`;
		// Then what comes out says little.
		if (printed !== null && !line.isGiven(printed))
			return `The reader takes even the printed “${given}” for “${printed}”. So what is left of it is for you to say.`;
		const text = line.last?.reading?.text;
		if (!text) return `“${given}” went in. Nothing that can be read came out${many}.`;
		return line.same
			? `“${given}” went in, and “${text}” is what the reader reads${many}.`
			: `“${given}” went in. The reader reads “${text}”${many}.`;
	});
	const doing = $derived(
		line.busy
			? `${trades[line.busy].medium} has it, number ${line.hands.indexOf(line.busy) + 1} of ${line.hands.length}.`
			: 'Getting ready.'
	);
	/** For those who listen: when a lap begins, and how the one before it ended. */
	const spoken = $derived.by(() => {
		if (verdict) return verdict;
		if (!line.given || !line.ready) return '';
		const before = line.laps[line.lap - 2];
		return `${before ? `Lap ${line.lap - 1} read “${before.text || 'nothing'}”. ` : ''}Lap ${line.lap} begins.`;
	});
</script>

<section class="wrap" aria-label="The relay">
	<Strip {line} {theme} />
	<div class="relay">
		<div class="ask">
			<label for="relay-word">Word</label>
			<WordInput
				id="relay-word"
				value={word}
				maxlength={10}
				ontyped={(typed) => {
					word = typed;
					giveWord(typed, 250);
					later(400);
				}}
			/>
			<div class="words" role="group" aria-label="Suggestions">
				{#each words as one (one)}
					<Chip
						pressed={word.trim() === one}
						onclick={() => {
							word = one;
							giveWord(one, 0);
							later(0);
						}}>{one}</Chip
					>
				{/each}
			</div>

			<p class="verdict h4" aria-hidden="true" class:now={!verdict}>
				{verdict || doing}<noscript>&nbsp;The relay needs JavaScript.</noscript>
			</p>
			<p class="sr-only" aria-live="polite">
				{spoken}<noscript>The relay needs JavaScript.</noscript>
			</p>
			<p class="sr-only" aria-live="polite">{moved}</p>
			<div class="actions">
				<Pill large off={!line.open} onclick={() => line.again()}>Another lap</Pill>
				<Pill large off={!line.going && !(line.open && line.same)} onclick={() => line.toggle()}
					>{line.going ? 'Stop after this lap' : 'Until it cannot be read'}</Pill
				>
			</div>
			{#if line.laps.length && line.readable}
				<ol class="laps tabular" aria-label="What was read after each lap">
					{#each line.laps as { text, same }, i (i)}
						<li class:same>Lap {i + 1} <b>{text || 'nothing'}</b></li>
					{/each}
				</ol>
			{/if}
			{#if line.lap >= MOST}<p class="note">Twelve laps are the most.</p>{/if}
			<div class="note">
				<p>
					The reader is not told the word. It knows how A to Z, a to z, the digits and . ! ? &amp; -
					look in this typeface, and finds the row of signs that fits best.
				</p>
				<p>
					Wipe over a picture, change the order, or leave somebody out: everyone after that starts
					again with what is left.
				</p>
				<p>
					The third picture of each engine is what comes of it when nobody looks for a cause, and the
					picture itself is taken for one.
				</p>
			</div>
		</div>

		<ol role="list" class="line">
			<li>
				<div>
					<h2 class="h4">{line.lap === 1 ? 'What goes in' : `What goes into lap ${line.lap}`}</h2>
					<p class="does">
						{line.lap === 1
							? 'The word, printed once. From here on there are only pictures.'
							: 'What came out of the lap before.'}
					</p>
				</div>
				<figure>
					<Sheet picture={line.first} {theme} />
					<figcaption>
						{#if line.lap === 1 && line.printed !== null}Reads <b>{line.printed || 'nothing'}</b
							>{:else}&nbsp;{/if}
					</figcaption>
				</figure>
			</li>
			{#each line.order as { hand }, at (hand)}
				<Turn
					{line}
					{hand}
					{at}
					{theme}
					href={live ? linkTo(mediumOf(hand), lastWord() || word) : ''}
					onmove={(event, by) => move(event, at, by)}
				/>
			{/each}
		</ol>
	</div>
</section>

<style>
	.relay {
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
		align-items: start;
		gap: var(--space-6) var(--space-7);
		margin-bottom: var(--space-9);
	}

	/* Beside the line, it says how far the word is, wherever one looks. */
	.ask {
		position: sticky;
		top: calc(var(--header-height, 4rem) + var(--space-5));
	}

	label {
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

	.verdict {
		min-height: 5.2em;
		margin-top: var(--space-6);
	}

	.now {
		color: var(--fg-3);
	}

	.note {
		margin-top: var(--space-4);
		max-width: 34em;
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.note p + p {
		margin-top: var(--space-2);
	}

	.line {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.line > li {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-4) var(--gutter);
		padding-bottom: var(--space-6);
	}

	.does {
		margin-top: var(--space-2);
		color: var(--fg-2);
		font-size: var(--text-small);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-top: var(--space-4);
	}

	figure {
		min-width: 0;
	}

	figure :global(canvas) {
		border-radius: var(--radius-m);
		background: var(--bg-raised);
	}

	figcaption {
		min-height: 2.6em;
		margin-top: var(--space-2);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	b {
		color: var(--fg);
		font-weight: 620;
	}

	.laps {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-4);
		margin-top: var(--space-4);
		padding: 0;
		list-style: none;
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.laps li:not(.same) b {
		color: var(--fg-2);
		text-decoration: line-through;
	}

	@media (max-width: 63.99rem) {
		.relay {
			grid-template-columns: 1fr;
		}

		.ask {
			position: static;
		}

		.verdict {
			min-height: 3.9em;
		}
	}

	@media (max-width: 47.99rem) {
		.line > li {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--space-3);
		}
	}
</style>
