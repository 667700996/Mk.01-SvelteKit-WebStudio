<!-- One order out of all, move by move: each replica is a lane that runs down the page. -->
<script lang="ts">
	import type { Told } from '$lib/engine/crdt/schedule';
	import { NAMES } from '$lib/engine/crdt/world';
	import { showing, tell } from './words';

	let { told, replicas, inks }: { told: Told[]; replicas: number; inks: string[] } = $props();
</script>

<div class="names" style:--lanes={replicas} aria-hidden="true">
	{#each { length: replicas }, lane (lane)}<span>{NAMES[lane]}</span>{/each}
</div>
<ol style:--lanes={replicas} aria-label="The schedule">
	{#each told as move, i (i)}
		<li>
			{#each { length: replicas }, lane (lane)}
				<span class="lane" aria-hidden="true">
					{#if lane === move.at}
						<span
							class="mark"
							class:arrives={move.kind === 'arrive'}
							class:deletes={move.kind === 'delete'}
							style:--ink={inks[move.write]}
						></span>
					{/if}
				</span>
			{/each}
			<span class="move">{NAMES[move.at]} {tell(move)}</span>
			<span class="then">clock {move.time}, shows {showing(move.shows)}</span>
		</li>
	{/each}
</ol>

<style>
	ol {
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--font-mono);
		font-size: 0.75rem;
	}

	.names,
	li {
		display: grid;
		grid-template-columns: repeat(var(--lanes), 1.25rem) minmax(0, 1fr) auto;
		align-items: center;
	}

	li {
		min-height: 1.6rem;
	}

	.names {
		margin: var(--space-4) 0 var(--space-1);
		color: var(--fg-3);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		text-align: center;
	}

	.move {
		padding-left: var(--space-2);
	}

	.then {
		padding-left: var(--space-2);
		color: var(--fg-3);
	}

	/* A lane is a replica's life, from top to bottom. */
	.lane {
		position: relative;
		align-self: stretch;
		background: linear-gradient(var(--line-strong), var(--line-strong)) center / 1px 100% no-repeat;
		forced-color-adjust: none;
	}

	.mark {
		position: absolute;
		inset: 50% auto auto 50%;
		width: 0.7rem;
		height: 0.7rem;
		border: 2px solid var(--ink);
		border-radius: 50%;
		background: var(--ink);
		translate: -50% -50%;
		forced-color-adjust: none;
	}

	.arrives {
		background: var(--bg-raised);
	}

	.deletes {
		border-radius: 0;
	}

	/* No room for both halves of a line: what the replica shows goes below. */
	@container (max-width: 20rem) {
		li {
			grid-template-columns: repeat(var(--lanes), 1.25rem) minmax(0, 1fr);
		}

		.lane {
			grid-row: span 2;
		}

		.then {
			grid-column: -2 / -1;
			padding-bottom: var(--space-2);
		}
	}
</style>
