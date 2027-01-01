<!--
	Marbles: a gas that becomes the word. Its marbles stand in the letters for one
	moment; the page works out where they have to be long before, by letting time run
	backwards. Nudge one of them by the least there is, and the word never comes.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { GasParams, GasScene, GasStatus } from '$lib/engine/gas/scene';
	import { putDown } from '../made.svelte';
	import { Stage } from '../stage.svelte';
	import { forgetWord } from '../word';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import WordField from '../controls/WordField.svelte';

	let { picker }: { picker: Snippet } = $props();

	const defaults: GasParams = { word: 'ORDER', time: 0 };
	const words = ['ORDER', 'Hello', 'Mk.01', 'Time', '구슬'];
	/** Steps before and after the word. The scene has the same number. */
	const REACH = 4000;
	let params = $state<GasParams>({ ...defaults });
	let status = $state<GasStatus | null>(null);
	let time = $state(0);
	/** The slider can be ahead of the marbles. */
	let at = $state(0);
	/** The part of the box that is taken, over time, as two lines. */
	let lines = $state({ shown: '', still: '' });
	const line = (taken: Float32Array) => {
		let [path, lifted] = ['', true];
		taken.forEach((v, i) => {
			if (Number.isNaN(v)) return void (lifted = true);
			path += `${lifted ? 'M' : 'L'}${i} ${(40 - 38 * v).toFixed(1)}`;
			lifted = false;
		});
		return path;
	};

	const lab = new Stage<GasScene>({
		start: () => later(),
		lost: () => {
			if (status) status = { ...status, running: false };
		}
	});
	/** Fetched when it is asked for: the swarm has no use for it. */
	const run = lab.fetch(async () => {
		const [{ createGasScene }, { mountScene }] = await Promise.all([
			import('$lib/engine/gas/scene'),
			import('$lib/engine/gl')
		]);
		const create = (canvas: HTMLCanvasElement) =>
			createGasScene(canvas, params, {
				onStatus: (s) => (status = s),
				onStats: (f) => (lab.fps = f),
				onTime: ({ at: now, shown, still }) => {
					[time, at] = [params.time, now];
					lines = { shown: line(shown), still: line(still) };
				}
			});
		return [mountScene, create];
	}, 'The marbles failed to load. Reload the page to try again.');

	// Debounced: every new word is a new gas.
	const later = (delay = 0) => lab.later(() => lab.scene?.make(), delay);

	const phase = $derived(status?.phase);
	const ready = $derived(phase === 'ready' && !lab.paused);
	const signed = (t: number) =>
		`${t < 0 ? '−' : t > 0 ? '+' : ''}${Math.abs(t).toLocaleString('en')}`;
	const count = (n: number) => n.toLocaleString('en');
	const many = (n: number) => `${count(n)} marble${n === 1 ? '' : 's'}`;
	const share = (v: number) => `${Math.round(100 * v)}%`;
	const readout = $derived.by(() => {
		if (!status) return 'Marbles';
		if (phase === 'blank') return 'Marbles / no word';
		if (phase === 'failed') return 'Marbles / stopped';
		if (phase === 'back') return `Time runs back / ${signed(at)}`;
		if (phase === 'checking') return 'And forwards / checking';
		if (at) return `Step ${signed(at)}`;
		return status.lost ? `Step 0 / ${count(status.lost)} astray` : 'Step 0 / the word';
	});
	const spoken = $derived.by(() => {
		if (lab.unsupported || !status) return '';
		if (phase === 'blank') return 'Type a word for the marbles.';
		if (phase === 'failed') return 'The marbles could not be moved.';
		if (phase !== 'ready') return `Looking for a gas that becomes “${status.word}”.`;
		if (status.wrong) return `${many(status.wrong)} did not come back to the word.`;
		const { nudges, fate, marbles, word } = status;
		if (!nudges)
			return `A gas of ${many(marbles)} becomes “${word}” in ${REACH.toLocaleString('en')} steps, with every marble in its place.`;
		const moved =
			nudges === 1
				? 'One marble was moved by one unit'
				: `${count(nudges)} marbles were moved by one unit each`;
		if (fate === null) return `${moved}.`;
		if (!fate) return `${moved}, and “${word}” still comes.`;
		return `${moved}, and ${count(fate)} of ${count(marbles)} miss “${word}”.`;
	});
	/** The chance that marbles thrown into the box all land in the letters: one in ten to this power. */
	const luck = $derived(status?.ink ? Math.round(-status.marbles * Math.log10(status.ink)) : 0);
	$effect(() => {
		if (phase === 'ready' && !status!.wrong)
			putDown(
				'Marbles',
				status!.word,
				`A gas of ${many(status!.marbles)} becomes the word, and each comes to its place to the last bit`
			);
	});
</script>

<Instrument
	label="Marbles in a box that come together as a word"
	hudLeft={readout}
	hudRight={lab.fps ? `${lab.fps} fps` : '-- fps'}
	unsupported={lab.unsupported}
	paused={lab.paused}
	onreset={() => {
		forgetWord();
		params.word = defaults.word;
		later();
	}}
	resetDisabled={params.word === defaults.word && !status?.nudges}
>
	{#snippet stage()}
		<canvas {@attach run} aria-hidden="true"></canvas>
		<p class="sr-only" aria-live="polite">{spoken}</p>
		{#if lines.still && !lab.unsupported}
			<svg class="taken" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
				<path class="axis" d="M100 0V40" />
				<path class="still" d={lines.still} />
				{#if status?.nudges}<path class="shown" d={lines.shown} />{/if}
				<path class="now" d="M{100 + (100 * at) / REACH} 0V40" />
			</svg>
		{/if}
	{/snippet}

	{#snippet controls()}
		{@render picker()}
		<WordField
			id="gs-word"
			medium="Marbles"
			value={params.word}
			{words}
			onword={(word, delay) => {
				params.word = word;
				later(delay);
			}}
		>
			The marbles only push each other where they touch. Where they start was found by letting the word
			fly apart backwards.
		</WordField>
		<div>
			<Range
				id="ma-time"
				label="Step"
				bind:value={
					() => time,
					(to) => {
						time = params.time = to;
						lab.scene?.wake();
					}
				}
				min={-REACH}
				max={REACH}
				step={20}
				format={signed}
			/>
			<div class="actions">
				<button
					type="button"
					class="button button--quiet"
					onclick={() => {
						if (ready) (status!.running ? lab.scene?.pause : lab.scene?.play)?.();
					}}
					aria-disabled={!ready}>{status?.running ? 'Stop time' : 'Let time run'}</button
				>
				<button
					type="button"
					class="button button--quiet"
					onclick={() => {
						if (ready) (status!.nudges ? lab.scene?.undo : lab.scene?.nudge)?.();
					}}
					aria-disabled={!ready}>{status?.nudges ? 'Put it back' : 'Nudge one'}</button
				>
			</div>
			<p class="note" style:--lines={7}>
				{#if phase === 'back' || phase === 'checking'}
					The marbles stand in the word, each with a push of its own. To find what came before, time
					runs backwards. Then it runs forwards, to see that they all come back.
				{:else if status?.nudges}
					{#if status.fate === null}
						One unit is a four-millionth of the radius of a marble.
					{:else if status.fate}
						A four-millionth of a radius, and {count(status.fate)} of {many(status.marbles)} will miss the
						word.
					{:else}
						That was too late, or too far from the others: the word still comes.
					{/if}
					{status.doubling
						? `The largest difference doubles about every ${Math.round(status.doubling)} steps.`
						: ''} Marbles turn blue as they leave the way they would have gone. The line below is how
					far all of them spread: without the nudge it dips at the word.
				{:else if ready}
					This is not a recording. Every step follows from the one before, forwards and backwards. The
					line below is how far they spread, by their entropy. Thrown in by chance, all would land in the
					letters once in 10<sup>{count(luck)}</sup> times. Click one, and see what a nudge does.
				{:else}
					Type a word, and the page looks for a gas that becomes it.
				{/if}
			</p>
		</div>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Marbles</dt><dd>{status?.marbles ? status.marbles.toLocaleString('en') : '--'}</dd></div>
			<div><dt>Spread over</dt><dd>{status?.spread ? `${share(status.spread)} of the box` : '--'}</dd></div>
			<div><dt>Not in place</dt><dd>{ready && !status!.nudges ? `${count(status!.wrong)} of ${count(status!.marbles)}` : '--'}</dd></div>
			<div><dt>Led astray</dt><dd>{ready ? status!.lost.toLocaleString('en') : '--'}</dd></div>
			<div><dt>Energy off by</dt><dd>{ready ? `${(100 * status!.drift).toFixed(2)}%` : '--'}</dd></div>
			<div><dt>Found in</dt><dd>{ready ? `${(status!.took / 1000).toFixed(1)} s` : '--'}</dd></div>
		</dl>
	{/snippet}
</Instrument>

<style>
	/* A finger that moves up or down is on its way through the page. */
	canvas {
		touch-action: pan-y;
		cursor: pointer;
	}

	.taken {
		position: absolute;
		inset: auto var(--space-4) var(--space-4);
		width: calc(100% - 2 * var(--space-4));
		height: 9%;
		overflow: visible;
		pointer-events: none;
	}

	.taken path {
		fill: none;
		stroke: var(--fg-3);
		stroke-width: 1px;
		vector-effect: non-scaling-stroke;
	}

	.taken .axis {
		stroke: var(--line);
	}

	.taken .still {
		stroke: var(--fg-2);
		stroke-width: 1.5px;
	}

	.taken .shown {
		stroke: var(--accent);
		stroke-width: 2px;
	}

	.taken .now {
		stroke: var(--fg);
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
