<!-- What every key can sound, by octaves. The three thick marks are the notes of its chord. -->
<script lang="ts">
	import type { DrumStatus } from '$lib/engine/glyph/drum';

	let {
		keys,
		lowest,
		struck
	}: {
		keys: DrumStatus['keys'];
		/** Hz at the left end. */
		lowest: number;
		struck: number | null;
	} = $props();

	const octaves = $derived(Math.log2(Math.max(...keys.flatMap(({ pitches }) => pitches)) / lowest));
	/** A mark at each pitch, a thousand units to the row. */
	const marks = (pitches: number[]) =>
		pitches
			.map((pitch) => (2 + (996 * Math.log2(pitch / lowest)) / (octaves || 1)).toFixed(1))
			.map((x) => `M${x} 0V10`)
			.join('');
</script>

<div class="spectrum" aria-hidden="true">
	{#each keys as { name, pitches, notes, off }, i (i)}
		<div class="row" class:lit={struck === i}>
			<span class="name">{name}</span>
			<svg viewBox="0 0 1000 10" preserveAspectRatio="none">
				<path d={marks(pitches)} />
				<path class="notes" d={marks(notes)} />
			</svg>
			{#if off !== null}<span class="off">{Math.round(off)} cents off</span>{/if}
		</div>
	{/each}
</div>

<style>
	.spectrum {
		position: absolute;
		inset: auto var(--space-4) var(--space-4);
		display: grid;
		grid-template-columns: max-content minmax(0, 1fr);
		gap: 2px var(--space-3);
		pointer-events: none;
	}

	/* All names share one column, as wide as the widest: a name can be several letters. */
	.row {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: subgrid;
		align-items: center;
		color: var(--fg-2);
		transition: color var(--duration-3) var(--ease-out);
	}

	.name,
	.off {
		font-size: 0.8125rem;
		line-height: 1.1;
	}

	.name {
		color: var(--fg);
		font-weight: 640;
	}

	.off {
		grid-area: 1 / 2;
		justify-self: end;
		padding-inline: var(--space-2);
		border-radius: var(--radius-s);
		background: var(--veil);
		font-variant-numeric: tabular-nums;
	}

	svg {
		grid-area: 1 / 2;
		width: 100%;
		height: clamp(5px, 1.1cqw, 9px);
		overflow: hidden;
	}

	path {
		fill: none;
		stroke: currentColor;
		stroke-width: 1px;
		vector-effect: non-scaling-stroke;
	}

	.notes {
		stroke: var(--fg);
		stroke-width: 3px;
	}

	.row.lit,
	.row.lit .name {
		color: var(--accent);
	}

	.row.lit .notes {
		stroke: var(--accent);
	}
</style>
