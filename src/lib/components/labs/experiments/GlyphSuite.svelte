<!--
	Glyph Suite — letters with bodies.

	Swarm is a living wordmark of thousands of particles, simulated and drawn off
	the main thread: the particles are re-paired with new letterforms along a
	Hilbert curve, so they travel the shortest plausible way. Drum stretches a
	skin over every letter and solves for the pitches its shape can sound; strike
	one to hear it. Ask for a chord, and each letter bends until its shape has it.
	Twins are two different shapes with the same pitches.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type {
		DrumParams,
		DrumScene,
		DrumStatus
	} from '$lib/engine/glyph/drum';
	import type { FieldParams } from '$lib/engine/glyph/field';
	import { createGlyphHost, type GlyphHost } from '$lib/engine/glyph/host';
	import { follow, say } from '../address';
	import { putDown } from '../made.svelte';
	import { save } from '../save';
	import { forgetWord, lastWord } from '../word';
	import Chip from '../controls/Chip.svelte';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import Toggle from '../controls/Toggle.svelte';
	import WordField from '../controls/WordField.svelte';

	type Mode = 'swarm' | 'drum';
	const modes = [
		{ value: 'swarm', label: 'Swarm' },
		{ value: 'drum', label: 'Drum' }
	] as const;
	let mode = $state<Mode>('swarm');
	// A link can open the drums: /labs/glyph-suite#drum
	follow((said, first) => {
		if (said.drum !== undefined) mode = 'drum';
		else if (!first) mode = 'swarm';
	});
	function turnTo(next: Mode) {
		mode = next;
		say({ drum: next === 'drum' ? '' : undefined, word: lastWord() || undefined });
	}
	let unsupported = $state<string | null>(null);
	let paused = $state(false);

	// Drum ----------------------------------------------------------------------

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
	let drummer: DrumScene | null = null;
	let drumFps = $state(0);
	let status = $state<DrumStatus | null>(null);
	let struckAt = $state<number | null>(null);
	let spoken = $state('');
	/** Read from the status, so that it follows the pitch slider. */
	const struck = $derived(struckAt === null ? undefined : status?.letters[struckAt]);

	/** The drums are fetched when they are asked for: the swarm has no use for them. */
	const runDrum: Attachment<HTMLCanvasElement> = (canvas) =>
		untrack(() => {
			let gone = false;
			let stop = () => {};
			Promise.all([import('$lib/engine/glyph/drum'), import('$lib/engine/gl')]).then(
				([{ createDrumScene }, { mountScene }]) => {
					if (gone) return;
					const events = {
						onStatus: (s: DrumStatus) => {
							const turned = s.word !== status?.word || s.phase !== status.phase;
							status = s;
							if (!turned) return;
							struckAt = null;
							spoken = standing(s);
						},
						onStats: (f: number) => (drumFps = f),
						onStrike: (index: number) => {
							struckAt = index;
							const { name, notes, pitches } = status!.letters[index];
							spoken = notes.length
								? `${name} rings a chord: ${notes.map(hz).join(', ')}.`
								: `${name} rings, lowest at ${hz(pitches[0])}.`;
						}
					};
					stop = mountScene<DrumScene>(
						canvas,
						() => (drummer = createDrumScene(canvas, drum, events)),
						{
							start: () => (paused = false),
							lost: () => {
								drummer = null;
								status = struckAt = null;
								spoken = '';
								paused = true;
								drumFps = 0;
							},
							fail: (reason) => (unsupported = reason)
						}
					);
				},
				() => (unsupported = 'The drums failed to load. Reload the page to try again.')
			);
			return () => {
				gone = true;
				stop();
				drummer = null;
				status = struckAt = unsupported = null;
				spoken = '';
				paused = false;
				drumFps = 0;
			};
		});

	$effect(() => {
		void [drum.lowest, drum.ring, drum.soft, drum.mode, drum.sound];
		untrack(() => drummer?.wake());
	});

	// Debounced: a new word means new skins, and every one of them is an equation.
	let drumTimer = 0;
	const restring = (next: Partial<DrumParams>, delay = 0) => {
		Object.assign(drum, next);
		struckAt = null;
		clearTimeout(drumTimer);
		drumTimer = window.setTimeout(() => drummer?.restring(), delay);
	};
	$effect(() => () => clearTimeout(drumTimer));

	const solved = $derived(status?.phase === 'ready');
	const hz = (pitch: number) => `${pitch < 100 ? pitch.toFixed(1) : Math.round(pitch)} Hz`;
	const drumReadout = $derived.by(() => {
		if (!status) return 'Drum';
		if (status.phase === 'blank') return 'Drum / no word';
		if (status.phase === 'failed') return 'Skin / not solved';
		if (status.phase === 'solving')
			return `Solving / skin ${status.solved} of ${status.skins || '…'}`;
		if (status.phase === 'bending')
			return status.bending
				? `Bending ${status.bending.name} / ${Math.round(status.bending.cents)} cents off`
				: 'Bending';
		return drum.mode ? `Skin / mode ${drum.mode}` : 'Skin / strike it';
	});
	/** Where a pitch stands on the scale under the letters: by octaves, from the lowest to the highest. */
	const octaves = $derived(
		Math.log2(Math.max(...(status?.letters ?? []).flatMap(({ pitches }) => pitches)) / drum.lowest)
	);
	const along = (pitch: number) =>
		(2 + (996 * Math.log2(pitch / drum.lowest)) / (octaves || 1)).toFixed(1);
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
		const drawing = solved && drummer?.outline();
		if (drawing) save(drawing, 'image/svg+xml', 'mk01-drum.svg');
	}

	// Swarm ---------------------------------------------------------------------

	const defaults = { text: 'Mk.01', weight: 720, tension: 34, turbulence: 0.35, damping: 0.06 };
	let text = $state(defaults.text);
	let weight = $state(defaults.weight);
	let field = $state<FieldParams>({
		tension: defaults.tension,
		turbulence: defaults.turbulence,
		damping: defaults.damping
	});
	let host: GlyphHost | null = null;
	let stats = $state<{ fps: number; simMs: number; thread: 'worker' | 'main' } | null>(null);
	let longTasks = $state(0);

	const words = ['Mk.01', 'Svelte', 'Signal', 'Matter', '한글', 'Hello'];

	const runSwarm: Attachment<HTMLCanvasElement> = (canvas) =>
		untrack(() => {
			try {
				host = createGlyphHost(canvas, {
					text,
					weight,
					params: $state.snapshot(field),
					onStats: (s) => (stats = s)
				});
			} catch (error) {
				unsupported = error instanceof Error ? error.message : String(error);
			}
			return () => {
				host?.destroy();
				host = null;
				stats = unsupported = null;
			};
		});

	// Proof that the main thread stays free: count long tasks (> 50 ms) while here.
	$effect(() => {
		let observer: PerformanceObserver | null = null;
		try {
			observer = new PerformanceObserver((list) => (longTasks += list.getEntries().length));
			observer.observe({ type: 'longtask' });
		} catch {
			// Long Tasks API unsupported (Safari, Firefox): the readout stays at zero.
		}
		return () => observer?.disconnect();
	});

	// Debounced: resampling the glyphs is the one costly step, and it happens on input.
	let timer = 0;
	$effect(() => {
		const t = text.trim() || ' ';
		const w = weight;
		clearTimeout(timer);
		timer = window.setTimeout(() => host?.setText(t, w), 120);
		return () => clearTimeout(timer);
	});

	$effect(() => {
		const params = $state.snapshot(field);
		untrack(() => host?.setParams(params));
	});

	const threadLabel = $derived(
		!stats ? '--' : stats.thread === 'worker' ? 'Web Worker' : 'main (fallback)'
	);

	// Both ----------------------------------------------------------------------

	const isDefault = $derived(
		mode === 'drum'
			? (Object.keys(drumDefaults) as (keyof DrumParams)[]).every(
					(k) => drum[k] === drumDefaults[k]
				)
			: text === defaults.text &&
					weight === defaults.weight &&
					field.tension === defaults.tension &&
					field.turbulence === defaults.turbulence &&
					field.damping === defaults.damping
	);

	function reset() {
		forgetWord();
		text = defaults.text;
		if (mode === 'drum') return restring({ ...drumDefaults });
		drum.word = drumDefaults.word;
		weight = defaults.weight;
		field = { tension: defaults.tension, turbulence: defaults.turbulence, damping: defaults.damping };
	}
	const count = (n: number | undefined) => (n ? n.toLocaleString('en') : '--');
</script>

<Instrument
	label={mode === 'drum' ? 'Letters as drums' : 'Particle typography viewport'}
	hudLeft={mode === 'drum' ? drumReadout : `Render thread / ${threadLabel}`}
	hudRight={mode === 'drum'
		? drumFps
			? `${drumFps} fps`
			: '-- fps'
		: stats
			? `${stats.fps} fps`
			: '-- fps'}
	{unsupported}
	{paused}
	onreset={reset}
	resetDisabled={isDefault}
>
	{#snippet stage()}
		{#if mode === 'drum'}
			<canvas class="drum" {@attach runDrum} aria-hidden="true"></canvas>
			<p class="sr-only" aria-live="polite">{unsupported ? '' : spoken}</p>
			{#if status?.letters.length && !unsupported}
				<div class="spectrum" aria-hidden="true">
					{#each status.letters as letter, i (i)}
						<div class="row" class:lit={struckAt === i}>
							<span class="name">{letter.name}</span>
							<svg viewBox="0 0 1000 10" preserveAspectRatio="none">
								<path d={letter.pitches.map((p) => `M${along(p)} 0V10`).join('')} />
								<path class="notes" d={letter.notes.map((p) => `M${along(p)} 0V10`).join('')} />
							</svg>
						</div>
					{/each}
				</div>
			{/if}
		{:else}
			<canvas {@attach runSwarm} aria-hidden="true"></canvas>
			<p class="sr-only">The word “{text}” drawn in particles that drift and reform.</p>
		{/if}
	{/snippet}

	{#snippet controls()}
		<Segmented name="gs-mode" legend="Mode" options={modes} bind:value={() => mode, turnTo} />
		<WordField
			id="gs-word"
			medium={mode === 'drum' ? 'Drums' : 'Particles'}
			value={mode === 'drum' ? drum.word : text}
			words={mode === 'drum' ? drumWords : words}
			maxlength={mode === 'drum' ? 8 : 12}
			aside={mode === 'drum' && drum.twins}
			onword={(word, delay) =>
				mode === 'drum' ? restring({ word, twins: false }, delay) : (text = word)}
		>
			{#snippet more()}
				{#if mode === 'drum'}
					<Chip pressed={drum.twins} onclick={() => restring({ twins: true })}>Twins</Chip>
				{/if}
			{/snippet}
			{#if mode === 'swarm'}
				Up to twelve letters. The particles find their way from one word to the next.
			{:else if drum.twins}
				Two shapes, one spectrum: every pitch of A is a pitch of B.
			{:else}
				Every connected piece of the word is a skin. Its shape alone sets the intervals between its pitches.
			{/if}
		</WordField>
		{#if mode === 'drum'}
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
				<div class="keys" role="group" aria-labelledby="gs-strike">
					{#each status?.letters ?? [] as letter, i (i)}
						<button
							type="button"
							class="key"
							class:lit={struckAt === i}
							aria-disabled={!letter.pitches.length || letter.passing}
							aria-label="Strike {letter.name}"
							onclick={() => drummer?.strike(i)}>{letter.name}</button
						>
					{/each}
					<button
						type="button"
						class="key all"
						aria-disabled={!solved}
						onclick={() => solved && drummer?.roll()}>Roll</button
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
		{:else}
			<Range
				id="gs-weight"
				label="Weight"
				bind:value={weight}
				min={100}
				max={900}
				step={10}
				format={(v) => String(v)}
			/>
			<Range
				id="gs-tension"
				label="Spring tension"
				bind:value={field.tension}
				min={2}
				max={120}
				step={1}
				format={(v) => `${v}/s²`}
			/>
			<Range
				id="gs-turbulence"
				label="Curl turbulence"
				bind:value={field.turbulence}
				min={0}
				max={1.5}
				step={0.01}
			/>
			<Range
				id="gs-damping"
				label="Velocity kept / s"
				bind:value={field.damping}
				min={0.005}
				max={0.6}
				step={0.005}
				format={(v) => `${Math.round(v * 1000) / 10}%`}
			/>
		{/if}
	{/snippet}

	{#snippet telemetry()}
		{#if mode === 'drum'}
			<dl>
				<div><dt>Frame rate</dt><dd>{drumFps || '--'} fps</dd></div>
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
		{:else}
			<dl>
				<div><dt>Frame rate</dt><dd>{stats?.fps ?? '--'} fps</dd></div>
				<div><dt>Sim + draw</dt><dd>{stats ? `${stats.simMs.toFixed(2)} ms` : '--'}</dd></div>
				<div><dt>Thread</dt><dd>{stats?.thread ?? '--'}</dd></div>
				<div><dt>Long tasks</dt><dd>{longTasks}</dd></div>
			</dl>
		{/if}
	{/snippet}
</Instrument>

<style>
	/* A finger that moves up or down is on its way through the page. */
	canvas.drum {
		touch-action: pan-y;
		cursor: pointer;
	}

	.spectrum {
		position: absolute;
		inset: auto var(--space-4) var(--space-4);
		display: grid;
		gap: 3px;
		pointer-events: none;
	}

	.row {
		display: grid;
		grid-template-columns: 1.25rem 1fr;
		align-items: center;
		color: var(--fg-3);
		transition: color var(--duration-3) var(--ease-out);
	}

	.name {
		font-family: var(--font-mono);
		font-size: 0.625rem;
		line-height: 1;
	}

	.row svg {
		width: 100%;
		height: clamp(5px, 1.1cqw, 9px);
		overflow: hidden;
	}

	.row path {
		fill: none;
		stroke: currentColor;
		stroke-width: 1px;
		vector-effect: non-scaling-stroke;
	}

	.row .notes {
		stroke: var(--fg);
		stroke-width: 3px;
	}

	.row.lit .notes {
		stroke: var(--accent);
	}

	.row.lit {
		color: var(--accent);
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

	.note {
		margin-top: var(--space-3);
		/* Room for the longest text, so that a new one moves nothing below it. */
		min-height: calc(var(--lines, 1) * 1lh);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.field-label {
		display: block;
		margin-bottom: var(--space-2);
		font-size: var(--text-small);
		font-weight: 520;
	}


</style>
