<!-- One crank, three cams, two arms and a pen: the smallest cams that write the word. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { mountScene } from '$lib/engine/gl';
	import { MOST } from '$lib/engine/writer/machine';
	import {
		createWriterScene,
		type WriterParams,
		type WriterScene,
		type WriterStatus
	} from '$lib/engine/writer/scene';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import WordField from '../controls/WordField.svelte';
	import { putDown } from '../made.svelte';
	import { save } from '../save';
	import { Stage } from '../stage.svelte';
	import { forgetWord } from '../word';

	let { picker }: { picker: Snippet } = $props();

	const defaults: WriterParams = { word: 'Hello', crank: 0, off: 0 };
	const words = ['Hello', 'WRITE', 'Mk.01', 'Quartz', '안녕'];
	let params = $state<WriterParams>({ ...defaults });
	let status = $state<WriterStatus | null>(null);
	let crank = $state(0);

	const lab = new Stage<WriterScene>({
		start: () => lab.later(() => lab.scene?.make()),
		lost: () => {
			if (status) status = { ...status, turning: false };
		}
	});
	const run = lab.mount(mountScene, (canvas) =>
		createWriterScene(canvas, params, {
			onStatus: (s) => (status = s),
			onStats: (f) => (lab.fps = f),
			onTurn: () => (crank = params.crank)
		})
	);

	const phase = $derived(status?.phase);
	const ready = $derived(phase === 'ready');
	const mm = (v: number, digits = 2) => `${v.toFixed(digits)} mm`;
	/** What cannot be told from none is not given as none. */
	const missed = (v: number) => (v < 0.01 ? 'less than 0.01 mm' : mm(Math.ceil(100 * v) / 100));
	const share = (v: number) => `${(100 * v).toFixed(1)}%`;
	const result = $derived(ready ? status!.result : null);
	/** Why there is no machine, and what would help. */
	const refusal = $derived(
		phase === 'refused'
			? `“${status!.word}” has too many lines: even with cams ${2 * MOST} mm wide the crank would have to go round ${status!.turns.toFixed(1)} times, and it has one turn. Fewer or plainer signs will do.`
			: ''
	);
	const readout = $derived.by(() => {
		if (!status) return 'Machine';
		if (phase === 'blank') return 'Machine / no word';
		if (phase === 'refused') return `Machine / ${status.turns.toFixed(1)} turns needed`;
		if (phase === 'failed') return 'Machine / not made';
		if (phase === 'making' && !status.facts)
			return status.radius ? `Trying cams / ${mm(2 * status.radius, 0)}` : 'Wanted / in pencil';
		return `Crank / ${Math.round(crank)}°`;
	});
	const spoken = $derived.by(() => {
		if (lab.unsupported || !status) return '';
		if (phase === 'blank') return 'Type a word for the machine to write.';
		if (phase === 'refused') return `No machine was made. ${refusal}`;
		if (phase === 'failed') return 'Something went wrong, and no machine was made. Another word may do.';
		if (!result) return `Making a machine that writes “${status.word}”.`;
		return `The machine for “${status.word}” is ready. It leaves ${share(result.bare)} of the letters bare, and puts ${share(result.over)} beside them.`;
	});
	$effect(() => {
		if (result && !status!.saw)
			putDown(
				'Machine',
				status!.word,
				`One turn of a crank writes it with cams of ${mm(2 * status!.radius, 0)}, and leaves ${share(result.bare)} of it bare`
			);
	});

	function saveParts() {
		const svg = ready && lab.scene?.parts();
		if (svg) save(svg, 'image/svg+xml', 'mk01-machine.svg');
	}
</script>

<Instrument
	label="A machine that writes a word when its crank is turned"
	hudLeft={readout}
	hudRight={lab.fps ? `${lab.fps} fps` : '-- fps'}
	unsupported={lab.unsupported}
	paused={lab.paused}
	onreset={() => {
		forgetWord();
		Object.assign(params, defaults);
		lab.later(() => lab.scene?.make());
	}}
	resetDisabled={params.word === defaults.word && params.off === defaults.off}
>
	{#snippet stage()}
		<canvas {@attach run} aria-hidden="true"></canvas>
		<p class="sr-only" aria-live="polite">{spoken}</p>
	{/snippet}

	{#snippet controls()}
		{@render picker()}
		<WordField
			id="ma-word"
			medium="Machine"
			value={params.word}
			{words}
			onword={(word, delay) => {
				params.word = word;
				lab.later(() => lab.scene?.make(), delay);
			}}
		>
			All of the word is in the edges of three cams: one for each arm, and one that lifts the paper
			to the pen.
		</WordField>
		<div>
			<Range
				id="ma-crank"
				label="Crank"
				bind:value={
					() => crank,
					(turned) => {
						crank = params.crank = turned;
						lab.scene?.wake();
					}
				}
				min={0}
				max={360}
				step={1}
				format={(v) => `${v.toFixed(0)}°`}
			/>
			<div class="actions">
				<button
					type="button"
					class="button button--quiet"
					onclick={() => {
						if (ready) (status?.turning ? lab.scene?.pause : lab.scene?.play)?.();
					}}
					aria-disabled={!ready || lab.paused}>{status?.turning ? 'Let it rest' : 'Turn the crank'}</button
				>
				<button
					type="button"
					class="button button--quiet"
					onclick={saveParts}
					aria-disabled={!ready || lab.paused}>Save the parts</button
				>
			</div>
		</div>
		<div>
			<Range
				id="ma-off"
				label="The saw is off by"
				bind:value={
					() => params.off,
					(off) => {
						params.off = off;
						lab.later(() => lab.scene?.saw(), 200);
					}
				}
				min={0}
				max={0.3}
				step={0.05}
				format={(v) => mm(v)}
			/>
			<p class="note" style:--lines={5}>
				{#if phase === 'refused'}
					{refusal}
				{:else if phase === 'failed'}
					Something went wrong, and no machine was made. Another word may do.
				{:else if result && status?.saw}
					The arms make every fault of the saw larger: the pen is off the way it was to go by up to
					{missed(result.plan)}, and {share(result.bare)} of the letters stay bare.
				{:else if result}
					The smallest cams that write it in one turn and push no arm at more than 32° from the way
					it goes. A round pen cannot fill square corners: {share(result.bare)} of the letters stay
					bare, and {share(result.over)} goes beside them.
				{:else}
					Every finished machine is turned once, and what its pen leaves is held against the letters
					as they were drawn.
				{/if}
			</p>
		</div>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Left bare</dt><dd>{result ? share(result.bare) : '--'}</dd></div>
			<div><dt>Put beside</dt><dd>{result ? share(result.over) : '--'}</dd></div>
			<div><dt>Off the middle</dt><dd>{result ? `${mm(result.usual, 3)} mostly, ${mm(result.off)} at most` : '--'}</dd></div>
			<div><dt>Off its plan</dt><dd>{result ? mm(result.plan, 3) : '--'}</dd></div>
			<div><dt>Cams</dt><dd>{status?.facts ? `${mm(2 * status.radius, 0)} wide` : '--'}</dd></div>
			<div><dt>Strokes</dt><dd>{status?.facts?.strokes ?? '--'}</dd></div>
			<div><dt>Ink</dt><dd>{status?.facts ? mm(status.facts.ink, 0) : '--'}</dd></div>
			<div><dt>Written twice</dt><dd>{status?.facts ? mm(status.facts.twice, 0) : '--'}</dd></div>
			<div><dt>Made in</dt><dd>{ready ? `${(status!.took / 1000).toFixed(1)} s` : '--'}</dd></div>
		</dl>
	{/snippet}
</Instrument>

<style>
	canvas {
		touch-action: pan-y;
		cursor: grab;
	}

	canvas:active {
		cursor: grabbing;
	}

	.actions {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr));
		gap: var(--space-2);
		margin-top: var(--space-3);
	}

	.button[aria-disabled='true'] {
		opacity: 0.5;
	}
</style>
