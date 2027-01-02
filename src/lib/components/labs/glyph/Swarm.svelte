<!--
	Grains go from one word to the next with the least to go in all: the page proves it. Two quicker
	ways to pair them are shown beside it; theirs cross thousands of times.
-->
<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import { mountScene } from '$lib/engine/gl';
	import {
		createSwarmScene,
		type SwarmParams,
		type SwarmScene,
		type SwarmStatus
	} from '$lib/engine/swarm/scene';
	import type { Kind } from '$lib/engine/swarm/work';
	import { forgetWord } from '../word';
	import { putDown } from '../made.svelte';
	import { Stage } from '../stage.svelte';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import Toggle from '../controls/Toggle.svelte';
	import WordField from '../controls/WordField.svelte';

	let { picker }: { picker: Snippet } = $props();

	const defaults: SwarmParams = {
		word: 'Mk.01',
		weight: 800,
		count: 2400,
		kind: 'shortest',
		ways: true
	};
	const words = ['Mk.01', 'Svelte', 'Signal', 'Matter', '한글', 'Hello'];
	const kinds = [
		{ value: 'shortest', label: 'Shortest' },
		{ value: 'nearest', label: 'Nearest first' },
		{ value: 'curve', label: 'By a curve' }
	] as const;
	let params = $state<SwarmParams>({ ...defaults });
	let status = $state<SwarmStatus | null>(null);

	const lab = new Stage<SwarmScene>({
		start: () => later(),
		lost: () => (status = null)
	});
	const run = lab.mount(mountScene, (canvas) =>
		createSwarmScene(canvas, params, {
			onStatus: (s) => (status = s),
			onStats: (f) => (lab.fps = f)
		})
	);
	const later = (delay = 0) => lab.later(() => lab.scene?.go(), delay);

	$effect(() => {
		void params.ways;
		untrack(() => lab.scene?.wake());
	});
	function send(kind: Kind) {
		params.kind = kind;
		lab.scene?.again();
	}

	const phase = $derived(status?.phase);
	const found = $derived(status?.found ?? null);
	const own = $derived(found?.[params.kind] ?? null);
	const number = (v: number) => Math.round(v).toLocaleString('en');
	/** How much longer all ways are together than they have to be. */
	const over = (kind: Kind) =>
		found ? `${(100 * (found[kind].whole / found.shortest.whole - 1 || 0)).toFixed(1)}%` : '--';
	const readout = $derived.by(() => {
		if (!status) return 'Swarm';
		if (phase === 'blank') return 'Swarm / no word';
		if (phase === 'failed') return 'Swarm / failed';
		if (phase === 'looking') return `Pairing / ${Math.round(100 * status.share)}%`;
		if (phase === 'pushed') return 'Pushed about';
		return own ? `${number(own.crossings)} ways cross` : 'Swarm';
	});
	const spoken = $derived.by(() => {
		if (lab.unsupported || !status) return '';
		if (phase === 'blank') return 'Type a word for the grains.';
		if (phase === 'failed') return 'The ways could not be worked out.';
		if (phase !== 'there' || !own) return '';
		const ways = own.crossings ? `${number(own.crossings)} of their ways cross` : 'no two of their ways cross';
		return `${number(status.count)} grains stand in “${status.word}”, and ${ways}.`;
	});
	$effect(() => {
		if (phase === 'there' && own && params.kind === 'shortest' && !own.crossings && status!.proof)
			putDown(
				'Particles',
				status!.word,
				`${number(status!.count)} grains on the shortest way for all of them together`
			);
	});
	const isDefault = $derived(
		params.word === defaults.word &&
			params.weight === defaults.weight &&
			params.count === defaults.count &&
			params.kind === defaults.kind &&
			params.ways === defaults.ways
	);
</script>

<Instrument
	label="Grains that go from one word to the next, each on a way of its own"
	hudLeft={readout}
	hudRight={lab.fps ? `${lab.fps} fps` : '-- fps'}
	unsupported={lab.unsupported}
	paused={lab.paused}
	onreset={() => {
		forgetWord();
		Object.assign(params, defaults);
		later();
	}}
	resetDisabled={isDefault}
>
	{#snippet stage()}
		<canvas {@attach run} aria-hidden="true"></canvas>
		<p class="sr-only" aria-live="polite">{spoken}</p>
	{/snippet}

	{#snippet controls()}
		{@render picker()}
		<WordField
			id="gs-word"
			medium="Particles"
			value={params.word}
			{words}
			maxlength={12}
			onword={(word, delay) => {
				params.word = word;
				later(delay);
			}}
		>
			Every grain goes to one place of the word. Of all ways to share out the places, this is the one
			with the least to go in all. Drag through the grains, and they find back.
		</WordField>
		<div>
			<Segmented
				name="gs-kind"
				legend="Who goes where"
				options={kinds}
				bind:value={() => params.kind, send}
			/>
			<table>
				<caption class="sr-only">Three ways to pair grains and places</caption>
				<thead>
					<tr><td></td><th scope="col">Farther</th><th scope="col">Crossings</th></tr>
				</thead>
				<tbody>
					{#each kinds as { value, label } (value)}
						<tr class:on={params.kind === value}>
							<th scope="row">{label}</th>
							<td>{over(value)}</td>
							<td>{found ? number(found[value].crossings) : '--'}</td>
						</tr>
					{/each}
				</tbody>
			</table>
			<p class="note">
				{#if status?.proof}
					Proven: with a price for every place, all {number(status.proof)} ways from a grain to a place
					were looked at, and no pairing is shorter by even a thousandth of a pixel.
				{:else}
					The proof comes with the pairing.
				{/if}
			</p>
		</div>
		<div>
			<div class="row">
				<button
					type="button"
					class="button button--quiet"
					onclick={() => lab.scene?.again()}
					aria-disabled={!found}>Go again</button
				>
				<button
					type="button"
					class="button button--quiet"
					onclick={() => lab.scene?.scatter()}
					aria-disabled={!found}>Scatter</button
				>
			</div>
		</div>
		<Toggle id="gs-ways" label="Keep the ways in sight" bind:checked={params.ways} />
		<Range
			id="gs-count"
			label="Grains"
			bind:value={
				() => params.count,
				(count) => {
					params.count = count;
					later(250);
				}
			}
			min={600}
			max={4000}
			step={100}
			format={number}
		/>
		<Range
			id="gs-weight"
			label="Weight"
			bind:value={
				() => params.weight,
				(weight) => {
					params.weight = weight;
					later(250);
				}
			}
			min={100}
			max={900}
			step={10}
			format={(v) => String(v)}
		/>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>All ways</dt><dd>{own ? number(own.whole) : '--'}</dd></div>
			<div><dt>Longest</dt><dd>{own ? number(own.longest) : '--'}</dd></div>
			<div><dt>Crossings</dt><dd>{own ? number(own.crossings) : '--'}</dd></div>
			<div><dt>Found in</dt><dd>{status?.took ? `${(status.took / 1000).toFixed(1)} s` : '--'}</dd></div>
		</dl>
	{/snippet}
</Instrument>

<style>
	canvas {
		touch-action: pan-y;
	}

	table {
		width: 100%;
		margin-top: var(--space-3);
		border-collapse: collapse;
		font-size: var(--text-small);
		font-variant-numeric: tabular-nums;
	}

	th,
	td {
		padding-block: var(--space-1);
		color: var(--fg-2);
		font-weight: 450;
		text-align: right;
	}

	th[scope='row'] {
		text-align: left;
	}

	thead th {
		font-size: 0.75rem;
	}

	.on > * {
		color: var(--fg);
		font-weight: 560;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.button[aria-disabled='true'] {
		opacity: 0.4;
		cursor: default;
	}
</style>
