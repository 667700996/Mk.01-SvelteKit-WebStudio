<!-- What an answer should be, and what may move. The proof stands under the slider, only there. -->
<script lang="ts">
	import Range from '../controls/Range.svelte';
	import type { Asking } from './asking.svelte';
	import type { Book } from './book.svelte';
	import { show, signed } from './page';

	let {
		book,
		asking,
		quiet
	}: {
		book: Book;
		asking: Asking;
		/** What happens now is not for a screen reader: nobody asked for it. */
		quiet: boolean;
	} = $props();

	/** ms that the numbers have to be still before it is said aloud how a question went. */
	const STILL = 700;
	/** Least change that counts as one. */
	const MOVED = 5e-4;

	let spoken = $state('');
	$effect(() => {
		const text = quiet || asking.found.kind === 'idle' ? '' : asking.outcome;
		const timer = setTimeout(() => (spoken = text), STILL);
		return () => clearTimeout(timer);
	});
</script>

<section class="ask" aria-labelledby="ask-title">
	<div class="ask-head">
		<h2 id="ask-title" class="label">Ask it backwards</h2>
		<div class="pick">
			<label for="asked" class="label">Answer</label>
			<select
				id="asked"
				value={asking.name}
				onchange={(event) => asking.choose(event.currentTarget.value)}
			>
				{#each asking.answers as name (name)}<option>{name}</option>{/each}
			</select>
		</div>
	</div>

	<div class="outcome">
		<p class="secondary">{asking.outcome}</p>
		<p class="sr-only" aria-live="polite">{spoken}</p>
		<button
			type="button"
			class="button button--quiet"
			onclick={() => asking.putBack()}
			disabled={quiet || !asking.canPutBack}>Put back</button
		>
	</div>

	<div class="want">
		{#if typeof asking.question === 'string'}
			<p class="secondary">{asking.question}.</p>
		{:else if asking.live?.reach}
			{@const { found } = asking.live.reach}
			<Range
				id="want"
				label="What it should be"
				min={0}
				max={1}
				step={0.001}
				format={() => book.says(asking.name)}
				disabled={asking.fixed}
				bind:value={() => asking.at, (t) => asking.slide(t)}
			/>
			<p class="ends tabular">
				{#if !asking.fixed}<span>{show(asking.name, found[0])}</span>{/if}
				<span class="proof">{asking.proof}</span>
				{#if !asking.fixed}<span>{show(asking.name, found[1])}</span>{/if}
			</p>
		{:else}
			<div class="words" role="group" aria-label="What it should say">
				{#each asking.live?.words ?? [] as word (word.text)}
					<button
						type="button"
						class="chip"
						aria-pressed={book.value(asking.name) === word.text}
						onclick={() => asking.pull(word.text)}
					>
						{#if word.possible}{word.text}{:else}<s>{word.text}</s>
							<span class="sr-only">(proven impossible)</span>{/if}
					</button>
				{/each}
			</div>
		{/if}
	</div>

	<table class="moves tabular">
		<caption class="sr-only">What moved to give the answer</caption>
		<thead class="label">
			<tr>
				<th scope="col">Input</th>
				<th scope="col" class="wide"
					>Change <span class="full">· a full bar is {asking.full * 100}%</span></th
				>
				<th scope="col" class="end">Now</th>
				<th scope="col" class="end slope">One more</th>
				<th scope="col" class="end">Hold</th>
			</tr>
		</thead>
		<tbody>
			{#each asking.moves as move (move.name)}
				<tr class:still={!move.free}>
					<th scope="row">{move.name}</th>
					<td class="wide">
						<div class="bar" class:end={move.end} aria-hidden="true">
							<i
								style:left="{50 + Math.min(0, move.share / asking.full) * 50}%"
								style:width="{Math.abs(move.share / asking.full) * 50}%"
							></i>
						</div>
						<span class="share"
							>{Math.abs(move.share) < MOVED ? '—' : `${signed(move.share * 100, 1)}%`}{move.end
								? ' · at its limit'
								: ''}</span
						>
					</td>
					<td class="end">{move.now.toLocaleString('en')} {move.unit}</td>
					<td class="end slope">{move.more}</td>
					<td class="end hold">
						<label>
							<span class="sr-only">Hold {move.name}</span>
							<input
								type="checkbox"
								checked={asking.held.includes(move.name)}
								onchange={() => asking.toggleHeld(move.name)}
							/>
						</label>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>

	<div class="keep" role="group" aria-label="Answers to keep as they are">
		<span class="label">Keep</span>
		{#each asking.keepable as name (name)}
			<button
				type="button"
				class="chip"
				aria-pressed={asking.keep.includes(name)}
				onclick={() => asking.toggleKept(name)}>{name}</button
			>
		{/each}
	</div>
</section>

<style>
	.ask {
		container-type: inline-size;
		margin-top: var(--space-7);
		padding-top: var(--space-5);
		border-top: var(--hairline) solid var(--line-strong);
		font-size: var(--text-small);
	}

	.ask-head,
	.pick,
	.outcome,
	.keep,
	.words {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	.ask-head {
		flex-wrap: wrap;
		justify-content: space-between;
	}

	select {
		padding: var(--space-2) var(--space-3);
		border: var(--hairline) solid var(--line-control);
		border-radius: var(--radius-s);
		background: var(--bg);
		color: var(--fg);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
	}

	.want {
		min-height: 5.75rem;
		margin-top: var(--space-4);
	}

	.ends {
		display: flex;
		justify-content: space-between;
		gap: var(--space-3);
		margin-top: var(--space-1);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.ends span {
		white-space: nowrap;
	}

	.ends .proof {
		text-align: center;
		white-space: normal;
	}

	.words,
	.keep {
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.chip {
		background: none;
		min-height: 1.75rem;
		padding: var(--space-1) var(--space-3);
		border: var(--hairline) solid var(--line-control);
		border-radius: 999px;
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.chip:hover {
		border-color: var(--fg);
		color: var(--fg);
	}

	.chip[aria-pressed='true'] {
		border-color: var(--fg);
		background: var(--fg);
		color: var(--bg);
	}

	.moves {
		width: 100%;
		margin-top: var(--space-4);
		border-collapse: collapse;
	}

	.moves th,
	.moves td {
		padding: var(--space-2) 0;
		border-bottom: var(--hairline) solid var(--line);
		font-weight: inherit;
		text-align: left;
		white-space: nowrap;
	}

	.moves tbody th {
		padding-right: var(--space-4);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
	}

	.moves .wide {
		width: 45%;
	}

	.moves .end {
		padding-left: var(--space-4);
		text-align: right;
	}

	.moves .full {
		color: var(--fg-3);
	}

	.moves .still {
		color: var(--fg-3);
	}

	.moves .hold {
		padding: 0;
	}

	.hold label {
		display: block;
		padding: var(--space-2) 0 var(--space-2) var(--space-4);
		cursor: pointer;
	}

	.moves input {
		width: 1.25rem;
		height: 1.25rem;
		margin: 0;
		accent-color: var(--accent);
		vertical-align: middle;
	}

	.wide .bar {
		position: relative;
		display: inline-block;
		width: 55%;
		height: 0.75rem;
		vertical-align: middle;
		background: linear-gradient(var(--line-control), var(--line-control)) center / 1px 100% no-repeat;
	}

	.bar i {
		position: absolute;
		inset-block: 2px;
		background: var(--accent);
	}

	.bar.end i {
		background: var(--danger);
	}

	.share {
		padding-left: var(--space-3);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.keep {
		margin-top: var(--space-4);
	}

	.outcome {
		justify-content: space-between;
		min-height: 3lh;
		margin-top: var(--space-4);
	}

	.outcome p {
		max-width: 34em;
	}

	.outcome button {
		flex: none;
	}

	/* The card sets the room, not the window: beside the source panel it is narrow early. */
	@container (max-width: 44rem) {
		.moves .slope {
			display: none;
		}
	}

	@container (max-width: 34rem) {
		.moves .full,
		.wide .bar {
			display: none;
		}

		.share {
			padding-left: 0;
		}

		.outcome {
			flex-direction: column;
			align-items: flex-start;
		}

		.outcome p:first-child {
			min-height: 4lh;
		}
	}
</style>
