<!--
	Light through the glass: a clear pane whose focused light is a word.

	Type one, and the page works out where every ray would have to land, then the
	surface that sends it there. Nothing is printed on the glass: lift it from
	the table and the light gathers into the word at one height only. Every pane
	is checked by dropping rays through it, and can be saved as a solid.
-->
<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import { mountScene } from '$lib/engine/gl';
	import { SUN } from '$lib/engine/optics/glass';
	import {
		createLensScene,
		DISTANCE,
		type LensParams,
		type LensScene,
		type LensStatus
	} from '$lib/engine/optics/scene';
	import { putDown } from '../made.svelte';
	import { save } from '../save';
	import { Stage } from '../stage.svelte';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import WordField from '../controls/WordField.svelte';
	import { forgetWord } from '../word';

	let { picker }: { picker: Snippet } = $props();

	const words = ['LIGHT', 'GLASS', 'Mk.01', 'Hello', '빛'];
	const defaults: LensParams = { word: 'LIGHT', floor: 0.3, distance: 120, size: 0.1, turn: 14 };

	let params = $state<LensParams>({ ...defaults });
	let status = $state<LensStatus | null>(null);

	const lab = new Stage<LensScene>({ lost: () => (status = null) });
	const run = lab.mount(mountScene, (canvas) =>
		createLensScene(canvas, params, {
			onStatus: (s) => (status = s),
			onStats: (f) => (lab.fps = f)
		})
	);

	$effect(() => {
		void [params.distance, params.size, params.turn];
		untrack(() => lab.scene?.wake());
	});

	// Debounced: every new word is a new piece of glass.
	const reshape = (change: Partial<LensParams>, delay = 0) => {
		Object.assign(params, change);
		lab.later(() => lab.scene?.shape(), delay);
	};

	const isDefault = $derived(
		(Object.keys(defaults) as (keyof LensParams)[]).every((k) => params[k] === defaults[k])
	);

	const ready = $derived(status?.phase === 'ready');
	const off = $derived(params.distance - defaults.distance);
	const readout = $derived.by(() => {
		if (!status) return 'Glass';
		if (status.phase === 'blank') return 'Glass / no word';
		if (status.phase === 'failed') return 'Glass / not found';
		if (status.phase === 'shaping')
			return `Shaping / round ${status.round} of ${status.rounds || '…'}`;
		if (Math.abs(off) < 0.5) return 'In focus / the word';
		return `${Math.abs(off).toFixed(0)} mm too ${off < 0 ? 'low' : 'high'}`;
	});
	const percent = (v: number | undefined) => (v === undefined ? '--' : `${(v * 100).toFixed(1)}%`);
	$effect(() => {
		if (!ready || !status?.proof) return;
		const { landed, asked, flat } = status.proof;
		putDown(
			'Light',
			status.word,
			`${percent(landed)} of the light on the letters, of ${percent(asked)} asked for. A flat pane leaves ${percent(flat)}`
		);
	});
	const announcement = $derived.by(() => {
		if (lab.unsupported || !status) return '';
		if (status.phase === 'blank') return 'Type a word for the glass to throw.';
		if (status.phase === 'failed') return `No glass was found for “${status.word}”.`;
		if (status.phase === 'shaping') return `Shaping glass for “${status.word}”.`;
		return `The glass for “${status.word}” is ready.`;
	});

	function saveSolid() {
		const solid = ready && lab.scene?.stl();
		if (solid) save(solid, 'model/stl', 'mk01-caustic-lens.stl');
	}
</script>

<Instrument
	label="A pane of glass above a table, and the light it throws"
	hudLeft={readout}
	hudRight={lab.fps ? `${lab.fps} fps` : '-- fps'}
	unsupported={lab.unsupported}
	paused={lab.paused}
	onreset={() => {
		forgetWord();
		reshape(defaults);
	}}
	resetDisabled={isDefault}
>
	{#snippet stage()}
		<canvas {@attach run} aria-hidden="true"></canvas>
		<p class="sr-only" aria-live="polite">{announcement}</p>
	{/snippet}

	{#snippet controls()}
		{@render picker()}
		<WordField
			id="cl-word"
			medium="Light"
			value={params.word}
			{words}
			onword={(word, delay) => reshape({ word }, delay)}
		>
			Up to eight letters. Nothing is printed on the glass: only its relief carries the word.
		</WordField>
		<Range
			id="cl-distance"
			label="Height above the table"
			bind:value={params.distance}
			min={DISTANCE.min}
			max={DISTANCE.max}
			step={1}
			format={(v) => `${v.toFixed(0)} mm`}
		/>
		<Range
			id="cl-size"
			label="Width of the light"
			bind:value={params.size}
			min={0}
			max={1.5}
			step={0.01}
			format={(v) => (v === SUN ? `${v}° · the sun` : `${v.toFixed(2)}°`)}
		/>
		<Range
			id="cl-turn"
			label="Walk round it"
			bind:value={params.turn}
			min={-60}
			max={60}
			step={1}
			format={(v) => `${v}°`}
		/>
		<Range
			id="cl-floor"
			label="Light between the letters"
			bind:value={() => params.floor, (floor) => reshape({ floor }, 250)}
			min={0.15}
			max={0.7}
			step={0.05}
			format={(v) => `${Math.round(v * 100)}%`}
		/>
		<div>
			<div class="actions">
				<button
					type="button"
					class="button button--quiet"
					onclick={() => lab.scene?.raise()}
					aria-disabled={!status?.lens}>Lift the glass</button
				>
				<button
					type="button"
					class="button button--quiet"
					onclick={saveSolid}
					aria-disabled={!ready}>Save as STL</button
				>
			</div>
			<p class="note">
				Acrylic, 120 mm wide. Mill it and polish it: printed layers scatter the light. Hang it 120 mm
				above a table, with the shaped side down.
			</p>
			<p class="note check">
				{#if status?.proof}
					Checked with {status.proof.rays.toLocaleString('en')} rays: {percent(status.proof.landed)}
					of the light lands on the letters. {percent(status.proof.asked)} was asked for, and a flat pane
					leaves {percent(status.proof.flat)} there.
				{:else if ready}
					Dropping rays through the finished glass…
				{:else}
					Every finished glass is checked by dropping rays through it.
				{/if}
			</p>
		</div>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Correlation</dt><dd>{status?.proof?.correlation.toFixed(3) ?? '--'}</dd></div>
			<div><dt>Shaped in</dt><dd>{status?.lens ? `${(status.lens.took / 1000).toFixed(2)} s` : '--'}</dd></div>
			<div><dt>Relief</dt><dd>{status?.lens ? `${status.lens.depth.toFixed(2)} mm` : '--'}</dd></div>
			<div><dt>Heights found</dt><dd>{status?.lens?.grid ?? '--'}</dd></div>
		</dl>
	{/snippet}
</Instrument>

<style>
	/* A finger that moves up or down is on its way through the page. */
	canvas {
		touch-action: pan-y;
	}

	.button[aria-disabled='true'] {
		opacity: 0.4;
		cursor: default;
	}

	.actions {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(6rem, auto));
		gap: var(--space-2);
	}

	/* The page keeps its height whichever sentence stands here. */
	.check {
		min-height: 4lh;
	}
</style>
