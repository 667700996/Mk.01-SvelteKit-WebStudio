<!-- What the search has to say, beside the disc. -->
<script lang="ts">
	import type { Question } from '$lib/engine/crdt/check';
	import type { play } from '$lib/engine/crdt/schedule';
	import Schedule from './Schedule.svelte';
	import { asking as askingWords } from './words';

	let {
		asking,
		finding,
		notes,
		told,
		colours,
		broken,
		onfailure
	}: {
		asking: Question;
		finding: string;
		notes: string[];
		/** The moves of the chosen schedule, or null before one is chosen. */
		told: ReturnType<typeof play>['told'] | null;
		/** The colours of the dots, or null where there is no picture to explain. */
		colours: { empty: string; writes: string[]; differ: string; wrong: string } | null;
		broken: boolean;
		/** Goes back to the failure. Given only while another state is looked at. */
		onfailure?: () => void;
	} = $props();
</script>

<div class="account">
	<p class="label asked">{askingWords(asking)}</p>
	<p class="finding">{finding}</p>
	{#each notes as note (note)}<p class="why">{note}</p>{/each}
	{#if told}
		<Schedule {told} replicas={asking.replicas} inks={colours?.writes ?? []} />
		{#if onfailure}
			<button type="button" class="button button--quiet" onclick={onfailure}>Show the failure</button>
		{/if}
	{/if}
	{#if colours}
		<p class="legend">
			<span>A dot is a state, a ring one move more. All show</span>
			{#each { length: asking.writes }, write (write)}
				<span class="key" style:--ink={colours.writes[write]}>{write + 1}</span>
			{/each}
			<span class="key" style:--ink={colours.empty}>nothing</span>
			<span class="key" style:--ink={colours.differ}>they differ</span>
			{#if broken}<span class="key hollow" style:--ink={colours.wrong}>wrong</span>{/if}
		</p>
	{/if}
</div>

<style>
	.account {
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding: var(--space-7) var(--space-5) var(--space-5) var(--space-3);
	}

	.button {
		align-self: start;
		margin-top: var(--space-3);
	}

	.asked {
		margin-bottom: var(--space-2);
		color: var(--accent);
	}

	.finding {
		font-size: var(--text-h4);
		font-weight: 560;
		letter-spacing: -0.018em;
		line-height: 1.25;
		text-wrap: balance;
	}

	.why {
		margin-top: var(--space-2);
		color: var(--fg-2);
		font-size: 0.8125rem;
		line-height: 1.45;
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-3);
		margin-top: var(--space-4);
		color: var(--fg-2);
		font-size: 0.75rem;
	}

	.key {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}

	.key::before {
		content: '';
		width: 0.6rem;
		height: 0.6rem;
		border: 2px solid var(--ink);
		border-radius: 50%;
		background: var(--ink);
		forced-color-adjust: none;
	}

	.hollow::before {
		background: none;
	}

	/* Below the disc, and as high as its longest schedule, so that nothing jumps. */
	@container (max-width: 42rem) {
		.account {
			justify-content: start;
			min-height: 31rem;
			padding: var(--space-2) var(--space-4) var(--space-5);
		}

		.legend {
			margin-top: auto;
			padding-top: var(--space-3);
		}
	}
</style>
