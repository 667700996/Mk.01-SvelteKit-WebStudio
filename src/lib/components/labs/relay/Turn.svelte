<!-- One engine's turn: the cause that it found, and what came of it and of the picture. -->
<script lang="ts">
	import type { HandName } from '$lib/engine/relay/stations';
	import type { Come } from '$lib/engine/relay/work';
	import type { Line } from './line.svelte';
	import Pill from './Pill.svelte';
	import Sheet from './Sheet.svelte';
	import { mediumOf, trades } from './trades';

	let {
		line,
		hand,
		at,
		theme,
		href,
		onmove
	}: {
		line: Line;
		hand: HandName;
		at: number;
		theme: number;
		/** Its own lab, once the page is alive. */
		href: string;
		onmove: (event: MouseEvent, by: -1 | 1) => void;
	} = $props();

	const out = $derived(line.order[at].out);
	const leg = $derived(line.legs[hand]);
	const busy = $derived(line.busy === hand);
	const { medium, does, taken } = $derived(trades[hand]);

	const percent = (v: number) => `${Math.round(100 * v)}%`;
	const leave = () =>
		line.change(line.order.map((one, i) => (i === at ? { ...one, out: !one.out } : one)));
</script>

{#snippet said({ like, reading }: Pick<Come, 'like' | 'reading'>)}
	<span title="100% is the same picture, 0% no more alike than chance"
		>{percent(like)} like what it was given</span
	>{#if reading}, reads <b>{reading.text || 'nothing'}</b>{/if}
{/snippet}

<li class:out class:busy>
	<div class="who">
		<h2 class="h4"><a href={href || `/labs/${mediumOf(hand).slug}`}>{medium}</a></h2>
		<p class="does">{does}</p>
		<div class="turns">
			<Pill off={at === 0} label="Move {medium} up" onclick={(event) => onmove(event, -1)}>↑</Pill>
			<Pill
				off={at === line.order.length - 1}
				label="Move {medium} down"
				onclick={(event) => onmove(event, 1)}>↓</Pill
			>
			<Pill pressed={out} onclick={leave}>Leave out<span class="sr-only"> {medium}</span></Pill>
			<Pill off={!leg?.work || out} onclick={() => line.wipeMiddle(hand)}
				>Wipe<span class="sr-only"> what {medium} passed on</span></Pill
			>
		</div>
	</div>
	{#if !out}
		<figure>
			<Sheet picture={leg?.work?.cause ?? null} cause {theme} />
			<figcaption>
				{#if leg}{leg.work?.said ?? 'Found nothing that makes this'}{:else if busy}Looking for a cause{:else}&nbsp;{/if}
			</figcaption>
		</figure>
		<figure class="came">
			<Sheet
				picture={leg ? line.passedBy(line.hands.indexOf(hand)) : null}
				{theme}
				onwipe={leg?.work ? (wiped) => line.spoil(hand, wiped) : undefined}
			/>
			<figcaption>
				{#if !leg}&nbsp;
				{:else if line.wiped.includes(hand)}Wiped over by hand{#if leg.reading}, reads
						<b>{leg.reading.text || 'nothing'}</b>{/if}
				{:else if leg.work}{@render said(leg)}
				{:else}Passed on as it was{#if leg.reading}, reads <b>{leg.reading.text || 'nothing'}</b>{/if}{/if}
			</figcaption>
		</figure>
		<figure class="taken">
			<Sheet picture={leg?.taken?.out ?? null} {theme} />
			<figcaption>
				<span class="how">{taken}.</span>
				{#if leg?.taken}{@render said(leg.taken)}{/if}
			</figcaption>
		</figure>
	{/if}
</li>

<style>
	li {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-4) var(--gutter);
		padding-block: var(--space-5) var(--space-6);
		border-top: var(--hairline) solid var(--line);
	}

	.out {
		color: var(--fg-2);
	}

	.who {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: end;
		gap: var(--space-2) var(--gutter);
	}

	h2 {
		grid-column: 1 / -1;
	}

	h2 a:hover {
		color: var(--accent);
	}

	.busy h2::after {
		content: '';
		display: inline-block;
		width: 8px;
		height: 8px;
		margin-left: var(--space-2);
		border-radius: 50%;
		background: var(--accent);
	}

	.does {
		max-width: 36em;
		color: var(--fg-2);
		font-size: var(--text-small);
	}

	.turns {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
	}

	figure {
		min-width: 0;
	}

	figure :global(canvas) {
		border-radius: var(--radius-m);
		background: var(--bg-raised);
	}

	.taken :global(canvas) {
		color: var(--fg-3);
		background: none;
		box-shadow: inset 0 0 0 1px var(--line);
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

	@media (max-width: 47.99rem) {
		li {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--space-3);
		}

		.who {
			grid-template-columns: minmax(0, 1fr);
		}

		/* What did not work stands below, beside its words. */
		.taken {
			display: grid;
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
		}

		.taken figcaption {
			margin-top: 0;
		}
	}
</style>
