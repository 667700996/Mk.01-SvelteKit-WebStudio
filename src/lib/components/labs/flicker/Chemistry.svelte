<!--
	Chemistry: a few seeds of catalyst grow together into the word, and then on into a maze. The reaction
	cannot be run backwards, so the seeds are found by sowing, waiting, and carrying the blame for what came
	out wrong back through every step, again and again.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { mountScene } from '$lib/engine/gl';
	import { SCRIPT, TERM } from '$lib/engine/reaction/recipe';
	import {
		createReactionScene,
		END,
		type ReactionParams,
		type ReactionScene,
		type ReactionStatus
	} from '$lib/engine/reaction/scene';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import Toggle from '../controls/Toggle.svelte';
	import WordField from '../controls/WordField.svelte';
	import { putDown } from '../made.svelte';
	import { Stage } from '../stage.svelte';
	import { forgetWord } from '../word';
	import Recipe from './Recipe.svelte';

	let { picker }: { picker: Snippet } = $props();

	const words = ['Mk.01', 'Seeds', 'CELL', 'Alive', '산호'];
	const defaults: ReactionParams = {
		word: 'Mk.01',
		...SCRIPT,
		pace: 110,
		brush: 3,
		marks: true,
		from: 'search'
	};
	const sources = [
		{ value: 'search', label: 'Found' },
		{ value: 'rule', label: 'By a rule' }
	] as const;
	let params = $state<ReactionParams>({ ...defaults });
	let status = $state<ReactionStatus | null>(null);
	let time = $state({ step: 0, going: false });

	const lab = new Stage<ReactionScene>({
		start: () => lab.later(() => lab.scene?.seek()),
		lost: () => (status = null)
	});
	const run = lab.mount(mountScene, (canvas) =>
		createReactionScene(canvas, params, {
			onStatus: (s) => (status = s),
			onTime: (step, going) => {
				if (step !== time.step || going !== time.going) time = { step, going };
			},
			onStats: (f) => (lab.fps = f)
		})
	);
	const sowSoon = () => lab.later(() => lab.scene?.sow(), 120);

	const growing = $derived(status?.phase === 'growing');
	const script = $derived(params.feed === SCRIPT.feed && params.kill === SCRIPT.kill);
	const share = (v: number | null | undefined) =>
		v === null || v === undefined ? '--' : `${(100 * v).toFixed(0)}%`;
	const number = (v: number) => v.toLocaleString('en');
	const readout = $derived.by(() => {
		if (!status) return 'Chemistry';
		if (status.phase === 'blank') return 'Chemistry / no word';
		if (status.phase === 'failed') return 'Chemistry / failed';
		if (status.phase === 'searching')
			return `Searching / ${status.found === null ? `${status.letters} of ${status.of}` : share(status.found)}`;
		return time.step === TERM && status.here !== null
			? `Step ${TERM} / ${share(status.here)} alike`
			: `Step ${number(time.step)}`;
	});
	const spoken = $derived.by(() => {
		if (lab.unsupported || !status) return '';
		if (status.phase === 'blank') return 'Type a word to grow.';
		if (status.phase === 'failed') return 'The seeds could not be looked for.';
		if (status.phase === 'searching') return `Looking for the seeds of “${status.word}”.`;
		if (status.touched || !script || params.from === 'rule') return '';
		return `${status.seeds} seeds were found that grow into “${status.word}”.`;
	});
	$effect(() => {
		if (!growing || status!.touched || !script || params.from === 'rule') return;
		if (status!.here !== null && status!.here > 0.7)
			putDown(
				'Chemistry',
				status!.word,
				`${status!.seeds} seeds that grow into it, ${share(status!.here)} alike`
			);
	});
	const isDefault = $derived(
		(Object.keys(defaults) as (keyof ReactionParams)[]).every((k) => params[k] === defaults[k])
	);
</script>

<Instrument
	label="A dish on which a few seeds grow into the word"
	hudLeft={readout}
	hudRight={lab.fps ? `${lab.fps} fps` : '-- fps'}
	unsupported={lab.unsupported}
	paused={lab.paused}
	onreset={() => {
		const same = params.word === defaults.word;
		forgetWord();
		Object.assign(params, defaults);
		lab.later(() => (same ? lab.scene?.sow() : lab.scene?.seek()));
	}}
	resetDisabled={isDefault}
>
	{#snippet stage()}
		<canvas {@attach run} class:taking={growing} aria-hidden="true"></canvas>
		<p class="sr-only" aria-live="polite">{spoken}</p>
	{/snippet}

	{#snippet controls()}
		{@render picker()}
		<WordField
			id="rd-word"
			medium="Chemistry"
			value={params.word}
			{words}
			onword={(word, delay) => {
				params.word = word;
				lab.later(() => lab.scene?.seek(), delay);
			}}
		>
			A few seeds that grow into the word, and then into a maze. Drag one of them, and see what
			becomes of it. Anywhere else, a hand draws.
		</WordField>
		<div>
			<Range
				id="rd-time"
				label="Time"
				bind:value={() => time.step, (step) => lab.scene?.goTo(step)}
				min={0}
				max={END}
				step={1}
				format={(v) => (v === TERM ? 'the word' : `step ${number(v)}`)}
				disabled={!growing}
			/>
			<div class="row">
				<button
					type="button"
					class="button button--quiet"
					aria-disabled={!growing}
					onclick={() => lab.scene?.play(!time.going)}>{time.going ? 'Pause' : 'Play'}</button
				>
				<button
					type="button"
					class="button button--quiet"
					aria-disabled={!growing}
					onclick={() => lab.scene?.goTo(TERM)}>The word</button
				>
				<button
					type="button"
					class="button button--quiet"
					aria-disabled={!growing}
					onclick={() => lab.scene?.sow()}>Sow again</button
				>
				<button
					type="button"
					class="button button--quiet"
					aria-disabled={!growing}
					onclick={() => lab.scene?.nudge()}>Nudge a seed</button
				>
			</div>
		</div>
		<div>
			<Segmented
				name="rd-from"
				legend="Seeds"
				options={sources}
				bind:value={
					() => params.from,
					(from) => {
						params.from = from;
						lab.scene?.sow();
					}
				}
			/>
			<dl class="both">
				<div><dt>Found</dt><dd>{share(status?.found)} alike</dd></div>
				<div><dt>By a rule</dt><dd>{share(status?.rule)} alike</dd></div>
			</dl>
			<p class="note">
				The rule lays a seed in the middle of every stroke, as much too short as its ends will grow.
				Yet ends that meet may push each other away.
			</p>
		</div>
		<Toggle
			id="rd-marks"
			label="Mark the seeds"
			bind:checked={
				() => params.marks,
				(marks) => {
					params.marks = marks;
					lab.scene?.wake();
				}
			}
		/>
		<Recipe
			value={params}
			onpick={(recipe) => {
				Object.assign(params, recipe);
				sowSoon();
			}}
		/>
		<Range
			id="rd-pace"
			label="Steps in a second, until the word"
			bind:value={params.pace}
			min={20}
			max={600}
			step={10}
			format={number}
		/>
		<Range
			id="rd-brush"
			label="Brush"
			bind:value={params.brush}
			min={2}
			max={12}
			step={0.5}
			format={(v) => `${v} cells`}
		/>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Seeds</dt><dd>{status?.seeds || '--'}</dd></div>
			<div><dt>The word</dt><dd>step {TERM}</dd></div>
			<div><dt>Alike</dt><dd>{share(status?.here)}</dd></div>
			<div><dt>Found in</dt><dd>{status?.took ? `${(status.took / 1000).toFixed(1)} s` : '--'}</dd></div>
		</dl>
	{/snippet}
</Instrument>

<style>
	/* A hand draws here, in every direction. */
	canvas {
		touch-action: none;
	}

	.taking {
		cursor: crosshair;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-top: var(--space-3);
	}

	.button[aria-disabled='true'] {
		opacity: 0.4;
		cursor: default;
	}

	.both {
		margin-top: var(--space-3);
		font-size: var(--text-small);
		font-variant-numeric: tabular-nums;
	}

	.both div {
		display: flex;
		justify-content: space-between;
		padding-block: var(--space-1);
	}
</style>
