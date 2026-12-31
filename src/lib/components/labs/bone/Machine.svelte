<!--
	Machine: one crank, three cams, two arms and a pen. The page finds the lines
	of the word and the smallest cams that can write them in one turn. Then it
	turns the finished cams, and compares what the pen left with the word.
-->
<script lang="ts">
	import { type Snippet, untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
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
	import { forgetWord } from '../word';

	let { picker }: { picker: Snippet } = $props();

	const defaults: WriterParams = { word: 'Hello', crank: 0, off: 0 };
	const words = ['Hello', 'WRITE', 'Mk.01', 'Quartz', '안녕'];
	let params = $state<WriterParams>({ ...defaults });
	let status = $state<WriterStatus | null>(null);
	let unsupported = $state<string | null>(null);
	let paused = $state(false);
	let fps = $state(0);
	let crank = $state(0);
	let scene: WriterScene | null = null;

	const run: Attachment<HTMLCanvasElement> = (canvas) =>
		untrack(() => {
			const stop = mountScene<WriterScene>(
				canvas,
				() =>
					(scene = createWriterScene(canvas, params, {
						onStatus: (s) => (status = s),
						onStats: (f) => (fps = f),
						onTurn: () => (crank = params.crank)
					})),
				{
					// Not at once: the address may have another word.
					start: () => {
						paused = false;
						later(() => scene?.make());
					},
					lost: () => {
						scene = null;
						if (status) status = { ...status, turning: false };
						paused = true;
						fps = 0;
					},
					fail: (reason) => (unsupported = reason)
				}
			);
			return () => {
				stop();
				scene = null;
			};
		});

	let timer = 0;
	const later = (begin: () => void, delay = 0) => {
		clearTimeout(timer);
		timer = window.setTimeout(begin, delay);
	};
	$effect(() => () => clearTimeout(timer));

	const phase = $derived(status?.phase);
	const ready = $derived(phase === 'ready');
	const mm = (v: number, digits = 2) => `${v.toFixed(digits)} mm`;
	/** What cannot be told from none is not given as none. */
	const missed = (v: number) => (v < 0.01 ? 'less than 0.01 mm' : mm(Math.ceil(100 * v) / 100));
	const readout = $derived.by(() => {
		if (!status) return 'Machine';
		if (phase === 'blank') return 'Machine / no word';
		if (phase === 'failed') return 'Machine / not found';
		if (phase === 'making')
			return status.facts ? 'Turning the cams' : `Trying cams / ${mm(status.radius, 0)}`;
		return `Crank / ${Math.round(crank)}°`;
	});
	const spoken = $derived.by(() => {
		if (unsupported || !status) return '';
		if (phase === 'blank') return 'Type a word for the machine to write.';
		if (phase === 'failed') return 'No machine was found for this word.';
		if (phase === 'making') return `Making a machine that writes “${status.word}”.`;
		return `The machine for “${status.word}” is ready. Its pen is off by ${missed(status.miss!)} at most.`;
	});
	$effect(() => {
		if (ready && !status!.off)
			putDown(
				'Machine',
				status!.word,
				`One turn of a crank writes it, ${missed(status!.miss!)} off at most, with cams of ${mm(2 * status!.radius, 0)}`
			);
	});

	function saveParts() {
		const svg = ready && scene?.parts();
		if (svg) save(svg, 'image/svg+xml', 'mk01-machine.svg');
	}
</script>

<Instrument
	label="A machine that writes a word when its crank is turned"
	hudLeft={readout}
	hudRight={fps ? `${fps} fps` : '-- fps'}
	{unsupported}
	{paused}
	onreset={() => {
		forgetWord();
		Object.assign(params, defaults);
		later(() => scene?.make());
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
				later(() => scene?.make(), delay);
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
						scene?.wake();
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
						if (ready) (status?.turning ? scene?.pause : scene?.play)?.();
					}}
					aria-disabled={!ready || paused}>{status?.turning ? 'Let it rest' : 'Turn the crank'}</button
				>
				<button
					type="button"
					class="button button--quiet"
					onclick={saveParts}
					aria-disabled={!ready || paused}>Save the parts</button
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
						later(() => scene?.saw(), 200);
					}
				}
				min={0}
				max={0.3}
				step={0.05}
				format={(v) => mm(v)}
			/>
			<p class="note" style:--lines={5}>
				{#if phase === 'failed'}
					No cams up to {2 * MOST} mm wide write this in one turn. A word with fewer lines may do.
				{:else if ready && status?.off}
					The arms make every fault of the saw larger: the pen is off by up to {missed(status.miss!)}.
				{:else if ready}
					These are the smallest cams with room for their pins that write the word in one turn, and
					push no arm at more than 32° from the way it goes. Turned once, they were off by {missed(
						status!.miss!
					)} at most.
				{:else}
					Every finished machine is turned once, and what its pen leaves is compared with the word.
				{/if}
			</p>
		</div>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Off by</dt><dd>{ready ? mm(status!.miss!, 3) : '--'}</dd></div>
			<div><dt>Cams</dt><dd>{status?.facts ? `${mm(2 * status.radius, 0)} wide` : '--'}</dd></div>
			<div><dt>Strokes</dt><dd>{status?.facts?.strokes ?? '--'}</dd></div>
			<div><dt>Ink</dt><dd>{status?.facts ? mm(status.facts.ink, 0) : '--'}</dd></div>
			<div><dt>Written twice</dt><dd>{status?.facts ? mm(status.facts.twice, 0) : '--'}</dd></div>
			<div><dt>Made in</dt><dd>{ready ? `${(status!.took / 1000).toFixed(1)} s` : '--'}</dd></div>
		</dl>
	{/snippet}
</Instrument>

<style>
	/* A finger that moves up or down is on its way through the page. */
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

	.note {
		min-height: calc(var(--lines, 1) * 1lh);
		margin-top: var(--space-3);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}
</style>
