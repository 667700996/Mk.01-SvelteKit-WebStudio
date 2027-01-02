<!-- The whole line at a glance: what was printed, and what each engine passed on. -->
<script lang="ts">
	import type { Line } from './line.svelte';
	import Sheet from './Sheet.svelte';
	import { trades } from './trades';

	let { line, theme }: { line: Line; theme: number } = $props();
</script>

<ol class="strip" role="list" aria-label="The line at a glance">
	<li>
		<Sheet picture={line.first} {theme} />
		<p>{line.lap === 1 ? 'Printed' : `Lap ${line.lap}`}</p>
	</li>
	{#each line.hands as hand, i (hand)}
		{@const leg = line.legs[hand]}
		{@const busy = line.busy === hand}
		<li class:busy class:lost={leg?.reading && !line.isGiven(leg.reading.text)}>
			<Sheet picture={leg || busy ? line.passedBy(leg ? i : i - 1) : null} {theme} />
			<p>{trades[hand].medium}</p>
		</li>
	{/each}
</ol>

<style>
	.strip {
		display: grid;
		grid-auto-columns: minmax(0, 1fr);
		grid-auto-flow: column;
		gap: var(--space-2);
		margin: 0 0 var(--space-7);
		padding: 0;
		list-style: none;
	}

	li {
		position: relative;
		min-width: 0;
	}

	li :global(canvas) {
		border-radius: var(--radius-s);
		background: var(--bg-raised);
	}

	.busy :global(canvas) {
		opacity: 0.35;
		outline: 1.5px solid var(--accent);
		outline-offset: -1px;
	}

	p {
		margin-top: var(--space-1);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.busy p {
		color: var(--accent);
	}

	.lost p {
		text-decoration: line-through;
	}

	@media (max-width: 47.99rem) {
		.strip {
			grid-auto-flow: row;
			grid-template-columns: repeat(4, minmax(0, 1fr));
			margin-bottom: var(--space-6);
		}
	}
</style>
