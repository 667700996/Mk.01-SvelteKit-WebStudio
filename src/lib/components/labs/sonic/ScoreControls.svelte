<!-- What the score is played by: how fast, how full, how loosely, in which mode, from which seed. -->
<script lang="ts">
	import type { ScaleName } from '$lib/engine/audio/theory';
	import Range from '../controls/Range.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import type { Score } from './score.svelte';

	let { score }: { score: Score } = $props();

	const scales: { value: ScaleName; label: string }[] = [
		{ value: 'lydian', label: 'Lydian' },
		{ value: 'dorian', label: 'Dorian' },
		{ value: 'aeolian', label: 'Aeolian' },
		{ value: 'pentatonic', label: 'Penta' }
	];
	/** Seeds are shown as four digits to the base of sixteen. */
	const SEEDS = 0xffff;
</script>

<Range
	id="so-tempo"
	label="Tempo"
	bind:value={score.settings.tempo}
	min={70}
	max={160}
	step={1}
	format={(v) => `${v} BPM`}
/>
<Range
	id="so-density"
	label="Density"
	bind:value={() => score.settings.density, (density) => score.rewrite({ density })}
	min={0}
	max={1}
	step={0.05}
/>
<Range
	id="so-swing"
	label="Swing"
	bind:value={score.settings.swing}
	min={0}
	max={0.3}
	step={0.01}
	format={(v) => `${Math.round(v * 100)}%`}
/>
<Segmented name="so-scale" legend="Mode" options={scales} bind:value={score.settings.scale} />
<div class="seed">
	<span class="label tabular">Seed {score.settings.seed.toString(16).padStart(4, '0')}</span>
	<button
		type="button"
		class="button button--quiet"
		onclick={() => score.rewrite({ seed: Math.floor(Math.random() * SEEDS) })}>New seed</button
	>
</div>

<style>
	.seed {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-3);
	}
</style>
