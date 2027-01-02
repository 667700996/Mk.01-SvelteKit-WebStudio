<!-- The score itself: four rhythms of sixteen steps. Every cell is a button, while it plays as well. -->
<script lang="ts">
	import { STEPS, VOICES, type Voice } from '$lib/engine/audio/engine';
	import type { Score } from './score.svelte';

	let { score, step }: { score: Score; /** The step that sounds now, or -1. */ step: number } = $props();

	const names: Record<Voice, string> = { kick: 'Kick', hat: 'Hat', bass: 'Bass', bell: 'FM bell' };
</script>

<section class="sequencer" aria-labelledby="sequencer-title">
	<div class="head">
		<h2 id="sequencer-title" class="label">Score — Euclidean patterns, editable</h2>
		<p class="label">{STEPS} steps · {VOICES.length} voices</p>
	</div>
	<div class="rows">
		{#each VOICES as voice (voice)}
			<div class="row" role="group" aria-label={names[voice]}>
				<span class="label">{names[voice]}</span>
				<div class="steps">
					{#each score.patterns[voice] as on, index}
						<button
							type="button"
							class="cell"
							class:beat={index % 4 === 0}
							class:now={index === step}
							aria-pressed={on}
							aria-label="{names[voice]}, step {index + 1}"
							onclick={() => score.flip(voice, index)}
						></button>
					{/each}
				</div>
			</div>
		{/each}
	</div>
</section>

<style>
	.sequencer {
		margin-top: var(--gutter);
		border: var(--hairline) solid var(--line);
		border-radius: var(--radius-l);
	}

	.head {
		display: flex;
		justify-content: space-between;
		gap: var(--space-4);
		padding: var(--space-4) var(--space-5);
		border-bottom: var(--hairline) solid var(--line);
	}

	.rows {
		display: grid;
		gap: var(--space-2);
		padding: var(--space-4) var(--space-5);
	}

	.row {
		display: grid;
		grid-template-columns: 6rem minmax(0, 1fr);
		align-items: center;
		gap: var(--space-4);
	}

	.steps {
		display: grid;
		grid-template-columns: repeat(16, minmax(0, 1fr));
		gap: 4px;
	}

	.cell {
		height: 1.75rem;
		min-width: 0;
		border: var(--hairline) solid var(--line);
		border-radius: var(--radius-s);
		background: transparent;
		transition:
			background-color var(--duration-1) var(--ease-out),
			border-color var(--duration-1) var(--ease-out),
			transform var(--duration-1) var(--ease-out);
	}

	.cell.beat {
		border-color: var(--line-strong);
	}

	.cell:hover {
		border-color: var(--fg);
	}

	.cell[aria-pressed='true'] {
		border-color: var(--fg);
		background: var(--fg);
	}

	.cell.now {
		transform: scaleY(1.12);
		border-color: var(--accent);
	}

	.cell.now[aria-pressed='true'] {
		background: var(--accent);
	}

	@media (max-width: 47.99rem) {
		.row {
			grid-template-columns: 1fr;
			gap: var(--space-2);
		}

		.steps {
			grid-template-columns: repeat(8, minmax(0, 1fr));
		}

		.cell {
			height: 1.5rem;
		}

		.head p {
			display: none;
		}
	}
</style>
