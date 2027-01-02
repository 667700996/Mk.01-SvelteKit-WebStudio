<!-- Drum solves for the pitches of every letter. Twins are two shapes with the same ones. -->
<script lang="ts">
	import { type Snippet, untrack } from 'svelte';
	import type { DrumParams, DrumScene, DrumStatus } from '$lib/engine/glyph/drum';
	import { putDown } from '../made.svelte';
	import { save } from '../save';
	import { Stage } from '../stage.svelte';
	import { forgetWord } from '../word';
	import Chip from '../controls/Chip.svelte';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import Toggle from '../controls/Toggle.svelte';
	import WordField from '../controls/WordField.svelte';
	import Pitches from './Pitches.svelte';

	let { picker }: { picker: Snippet } = $props();

	const drumDefaults: DrumParams = {
		word: 'DRUM',
		twins: false,
		tuning: 'drawn',
		lowest: 82,
		ring: 0.7,
		soft: 0.15,
		mode: 0,
		sound: true
	};
	const tunings = [
		{ value: 'drawn', label: 'As drawn' },
		{ value: 'major', label: 'Major' },
		{ value: 'minor', label: 'Minor' },
		{ value: 'song', label: 'Song' }
	] as const;
	const drumWords = ['DRUM', 'BOOM', 'Mk.01', 'Quartz', '북소리'];
	let drum = $state<DrumParams>({ ...drumDefaults });
	let status = $state<DrumStatus | null>(null);
	let struckAt = $state<number | null>(null);
	let spoken = $state('');
	/** Read from the status, so that it follows the pitch slider. */
	const struck = $derived(struckAt === null ? undefined : status?.keys[struckAt]);

	const lab = new Stage<DrumScene>({
		lost: () => {
			status = struckAt = null;
			spoken = '';
		}
	});
	/** The drums are fetched when they are asked for: the swarm has no use for them. */
	const run = lab.fetch(async () => {
		const [{ createDrumScene }, { mountScene }] = await Promise.all([
			import('$lib/engine/glyph/drum'),
			import('$lib/engine/gl')
		]);
		const create = (canvas: HTMLCanvasElement) =>
			createDrumScene(canvas, drum, {
				onStatus: (s) => {
					const turned = s.word !== status?.word || s.phase !== status.phase;
					status = s;
					if (!turned) return;
					struckAt = null;
					spoken = standing(s);
				},
				onStats: (f) => (lab.fps = f),
				onStrike: (index) => {
					struckAt = index;
					const { name, notes, pitches } = status!.keys[index];
					spoken = notes.length
						? `${name} rings a chord: ${notes.map(hz).join(', ')}.`
						: `${name} rings, lowest at ${hz(pitches[0])}.`;
				}
			});
		return [mountScene, create];
	}, 'The drums failed to load. Reload the page to try again.');

	$effect(() => {
		void [drum.lowest, drum.ring, drum.soft, drum.mode, drum.sound];
		untrack(() => lab.scene?.wake());
	});

	// Debounced: a new word means new skins, and every one of them is an equation.
	const restring = (next: Partial<DrumParams>, delay = 0) => {
		Object.assign(drum, next);
		struckAt = null;
		lab.later(() => lab.scene?.restring(), delay);
	};

	const solved = $derived(status?.phase === 'ready');
	const hz = (pitch: number) => `${pitch < 100 ? pitch.toFixed(1) : Math.round(pitch)} Hz`;
	const bending = $derived(status?.keys.filter(({ off }) => off !== null) ?? []);
	const drumReadout = $derived.by(() => {
		if (!status) return 'Drum';
		if (status.phase === 'blank') return 'Drum / no word';
		if (status.phase === 'failed') return 'Skin / not solved';
		if (status.phase === 'solving')
			return `Solving / skin ${status.solved} of ${status.skins || '…'}`;
		if (status.phase === 'bending')
			return bending.length === 1
				? `Bending ${bending[0].name} / ${Math.round(bending[0].off!)} cents off`
				: `Bending ${bending.length || ''} letters`;
		return drum.mode ? `Skin / mode ${drum.mode}` : 'Skin / strike it';
	});
	/** Said when things change, and not again when a slider moves the pitches. */
	function standing({ phase, word, tuned }: DrumStatus) {
		if (phase === 'blank') return 'Type a word to string.';
		if (phase === 'failed') return `“${word}” could not be solved.`;
		if (phase === 'bending') return `Bending the letters of “${word}” into tune.`;
		if (phase === 'solving')
			return drum.twins ? 'Working out how the twins sound.' : `Working out how “${word}” sounds.`;
		if (tuned)
			return tuned.reached
				? `“${word}” is in tune, ready to strike.`
				: `“${word}” is as near to its chord as it gets, ${cents(tuned.cents)} off, and ready to strike.`;
		return drum.twins ? 'Two drums, ready to strike.' : `“${word}” is ready to strike.`;
	}

	$effect(() => {
		if (status?.phase === 'ready' && !drum.twins && status.modes === status.counted)
			putDown('Drums', status.word, `${status.modes} modes found, and a second method counts as many`);
	});

	const cents = (off: number | undefined) =>
		off === undefined ? '--' : `${off < 10 ? off.toFixed(1) : Math.round(off)} cents`;

	function saveOutline() {
		const drawing = solved && lab.scene?.outline();
		if (drawing) save(drawing, 'image/svg+xml', 'mk01-drum.svg');
	}

	const count = (n: number | undefined) => (n ? n.toLocaleString('en') : '--');
</script>

<Instrument
	label="Letters as drums"
	hudLeft={drumReadout}
	hudRight={lab.fps ? `${lab.fps} fps` : '-- fps'}
	unsupported={lab.unsupported}
	paused={lab.paused}
	onreset={() => {
		forgetWord();
		restring({ ...drumDefaults });
	}}
	resetDisabled={(Object.keys(drumDefaults) as (keyof DrumParams)[]).every(
		(k) => drum[k] === drumDefaults[k]
	)}
>
	{#snippet stage()}
		<canvas {@attach run} aria-hidden="true"></canvas>
		<p class="sr-only" aria-live="polite">{lab.unsupported ? '' : spoken}</p>
		{#if status?.keys.length && !lab.unsupported}
			<Pitches keys={status.keys} lowest={drum.lowest} struck={struckAt} />
		{/if}
	{/snippet}

	{#snippet controls()}
		{@render picker()}
		<WordField
			id="gs-word"
			medium="Drums"
			value={drum.word}
			words={drumWords}
			aside={drum.twins}
			onword={(word, delay) => restring({ word, twins: false }, delay)}
		>
			{#snippet more()}
				<Chip pressed={drum.twins} onclick={() => restring({ twins: true })}>Twins</Chip>
			{/snippet}
			{#if drum.twins}
				Two shapes, one spectrum: every pitch of A is a pitch of B.
			{:else}
				Every connected piece of the word is a skin. Its shape alone sets the intervals between its pitches.
			{/if}
		</WordField>
		{#if !drum.twins}
			<div>
				<Segmented
					name="gs-tuning"
					legend="Bend the letters into"
					options={tunings}
					bind:value={() => drum.tuning, (tuning) => restring({ tuning })}
				/>
				<p class="note" style:--lines={3}>
					{#if drum.tuning === 'drawn'}
						Ask for a chord, and each outline moves until the three lowest pitches of its skin make it.
					{:else if status?.tuned && solved}
						{#if status.tuned.reached}
							Every interval is within {cents(status.tuned.cents)}, checked on a finer grid. It was up to {cents(status.tuned.before)} off.
						{:else}
							As near as it gets: {cents(status.tuned.cents)} off, and {cents(status.tuned.before)} before.
						{/if}
						The thin line is the word before.
					{:else}
						The outlines are moving until every letter has its chord. The thin line is the word before.
					{/if}
				</p>
			</div>
		{/if}
		<div>
			<span class="field-label" id="gs-strike">Strike</span>
			<div class="keys" role="group" aria-labelledby="gs-strike" dir="auto">
				{#each status?.keys ?? [] as letter, i (i)}
					<button
						type="button"
						class="key"
						class:lit={struckAt === i}
						aria-disabled={!letter.pitches.length || letter.off !== null}
						aria-label="Strike {letter.name}"
						onclick={() => lab.scene?.strike(i)}>{letter.name}</button
					>
				{/each}
				<button
					type="button"
					class="key all"
					aria-disabled={!solved}
					onclick={() => solved && lab.scene?.roll()}>Roll</button
				>
			</div>
			<p class="note" style:--lines={2}>
				{#if struck?.pitches.length}
					{struck.name}{struck.chord ? ` (${struck.chord})` : ''}: {(struck.notes.length
						? struck.notes
						: struck.pitches.slice(0, 3)
					)
						.map(hz)
						.join(', ')}{struck.notes.length ? ' and higher' : ' …'}
				{:else}
					Or strike the letters themselves. {drum.tuning === 'drawn' || drum.twins
						? 'Where you hit changes the sound.'
						: 'Each note of the chord has its own place.'}
				{/if}
			</p>
		</div>
		<Range
			id="gs-lowest"
			label="Lowest pitch"
			bind:value={drum.lowest}
			min={40}
			max={220}
			step={1}
			format={(v) => `${v} Hz`}
		/>
		<Range
			id="gs-ring"
			label="Ring"
			bind:value={drum.ring}
			min={0.1}
			max={2}
			step={0.05}
			format={(v) => `${v.toFixed(2)} s`}
		/>
		<Range
			id="gs-soft"
			label="Mallet"
			bind:value={drum.soft}
			min={0}
			max={1}
			step={0.05}
			format={(v) => (v < 0.1 ? 'stick' : v < 0.5 ? 'felt' : 'palm')}
		/>
		<Range
			id="gs-one"
			label="One mode alone"
			bind:value={drum.mode}
			min={0}
			max={40}
			step={1}
			format={(v) => (v ? `${v} of 40` : 'off')}
		/>
		<Toggle id="gs-sound" label="Sound" bind:checked={drum.sound} />
		<div>
			<button type="button" class="button button--quiet" onclick={saveOutline} aria-disabled={!solved}
				>Save outline as SVG</button
			>
			<p class="note">One path, as large as fits a square of 300 mm.</p>
		</div>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Frame rate</dt><dd>{lab.fps || '--'} fps</dd></div>
			<div><dt>Solved in</dt><dd>{status?.took ? `${Math.round(status.took)} ms` : '--'}</dd></div>
			<div><dt>Grid points</dt><dd>{count(status?.points)}</dd></div>
			<div><dt>Modes</dt><dd>{count(status?.modes)}</dd></div>
			<div>
				<dt>Missed</dt>
				<dd>{solved && status ? `${status.counted - status.modes} of ${status.counted}` : '--'}</dd>
			</div>
			{#if drum.twins}
				<div>
					<dt>Twins apart</dt>
					<dd>{status?.apart == null ? '--' : `${(status.apart * 100).toFixed(2)}%`}</dd>
				</div>
			{:else if drum.tuning !== 'drawn'}
				<div><dt>Out of tune</dt><dd>{cents(status?.tuned?.cents)}</dd></div>
			{:else}
				<div><dt>Thread</dt><dd>{status?.thread ?? '--'}</dd></div>
			{/if}
		</dl>
	{/snippet}
</Instrument>

<style>
	canvas {
		touch-action: pan-y;
		cursor: pointer;
	}

	.keys {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
	}

	.key {
		min-width: 2.25rem;
		height: 2.25rem;
		padding: 0 var(--space-2);
		border: var(--hairline) solid var(--line-control);
		border-radius: var(--radius-m);
		background: none;
		color: var(--fg);
		font-weight: 640;
	}

	.key:hover:not([aria-disabled='true']),
	.key.lit {
		border-color: var(--accent);
		color: var(--accent);
	}

	/* Not `disabled`: that would throw the focus away each time a word is solved. */
	.key[aria-disabled='true'] {
		opacity: 0.4;
		cursor: default;
	}

	.all {
		padding-inline: var(--space-3);
		font-weight: 480;
	}

	.field-label {
		display: block;
		margin-bottom: var(--space-2);
		font-size: var(--text-small);
		font-weight: 520;
	}
</style>
