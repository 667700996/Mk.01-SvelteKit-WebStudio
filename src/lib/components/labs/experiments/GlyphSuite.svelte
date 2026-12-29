<!--
	Glyph Suite — letters with bodies.

	Swarm is a living wordmark of thousands of particles, simulated and drawn off
	the main thread: the particles are re-paired with new letterforms along a
	Hilbert curve, so they travel the shortest plausible way. Drum stretches a
	skin over every letter and solves for the pitches its shape can sound; strike
	one to hear it. Twins are two different shapes with the same pitches.
-->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type {
		DrumParams,
		DrumScene,
		DrumStatus
	} from '$lib/engine/glyph/drum';
	import type { FieldParams } from '$lib/engine/glyph/field';
	import { createGlyphHost, type GlyphHost } from '$lib/engine/glyph/host';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import Toggle from '../controls/Toggle.svelte';

	type Mode = 'swarm' | 'drum';
	const modes = [
		{ value: 'swarm', label: 'Swarm' },
		{ value: 'drum', label: 'Drum' }
	] as const;
	let mode = $state<Mode>('swarm');
	// A link can open the drums: /labs/glyph-suite#drum
	onMount(() => {
		if (location.hash === '#drum') mode = 'drum';
	});
	let unsupported = $state<string | null>(null);
	let paused = $state(false);

	// Drum ----------------------------------------------------------------------

	const drumDefaults: DrumParams = {
		word: 'DRUM',
		twins: false,
		lowest: 82,
		ring: 0.7,
		soft: 0.15,
		mode: 0,
		sound: true
	};
	const drumWords = ['DRUM', 'BOOM', 'Mk.01', 'Quartz', '북소리'];
	let drum = $state<DrumParams>({ ...drumDefaults });
	let drummer: DrumScene | null = null;
	let drumFps = $state(0);
	let status = $state<DrumStatus | null>(null);
	let struckAt = $state<number | null>(null);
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
							if (s.word !== status?.word) struckAt = null;
							status = s;
						},
						onStats: (f: number) => (drumFps = f),
						onStrike: (index: number) => (struckAt = index)
					};
					stop = mountScene<DrumScene>(
						canvas,
						() => (drummer = createDrumScene(canvas, drum, events)),
						{
							start: () => (paused = false),
							lost: () => {
								drummer = null;
								status = struckAt = null;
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
		return drum.mode ? `Skin / mode ${drum.mode}` : 'Skin / strike it';
	});
	/** Where a pitch stands on the scale under the letters: by octaves, from the lowest to the highest. */
	const octaves = $derived(
		Math.log2(Math.max(...(status?.letters ?? []).flatMap(({ pitches }) => pitches)) / drum.lowest)
	);
	const along = (pitch: number) =>
		(2 + (996 * Math.log2(pitch / drum.lowest)) / (octaves || 1)).toFixed(1);
	const announcement = $derived.by(() => {
		if (unsupported) return '';
		if (!status) return '';
		if (status.phase === 'blank') return 'Type a word to string.';
		if (status.phase === 'failed') return `“${status.word}” could not be solved.`;
		if (!solved && drum.twins) return 'Working out how the twins sound.';
		if (!solved) return `Working out how “${status.word}” sounds.`;
		if (struck?.pitches.length)
			return `${struck.name} rings, lowest at ${hz(struck.pitches[0])}.`;
		return drum.twins ? 'Two drums, ready to strike.' : `“${status.word}” is ready to strike.`;
	});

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
		if (mode === 'drum') return restring({ ...drumDefaults });
		text = defaults.text;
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
			<p class="sr-only" aria-live="polite">{announcement}</p>
			{#if status?.letters.length && !unsupported}
				<div class="spectrum" aria-hidden="true">
					{#each status.letters as letter, i (i)}
						<div class="row" class:lit={struckAt === i}>
							<span class="name">{letter.name}</span>
							<svg viewBox="0 0 1000 10" preserveAspectRatio="none">
								<path d={letter.pitches.map((p) => `M${along(p)} 0V10`).join('')} />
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
		<Segmented name="gs-mode" legend="Mode" options={modes} bind:value={mode} />
		{#if mode === 'drum'}
			<div>
				<label class="field-label" for="gs-drum">Word</label>
				<input
					id="gs-drum"
					class="text"
					value={drum.word}
					oninput={(event) => restring({ word: event.currentTarget.value, twins: false }, 250)}
					maxlength="8"
					autocomplete="off"
					spellcheck="false"
				/>
				<div class="words" role="group" aria-label="Suggestions">
					{#each drumWords as word (word)}
						<button
							type="button"
							class="chip"
							aria-pressed={!drum.twins && drum.word.trim() === word}
							onclick={() => restring({ word, twins: false })}>{word}</button
						>
					{/each}
					<button
						type="button"
						class="chip"
						aria-pressed={drum.twins}
						onclick={() => restring({ twins: true })}>Twins</button
					>
				</div>
				<p class="note">
					{#if drum.twins}
						Two shapes, one spectrum: every pitch of A is a pitch of B.
					{:else}
						Every connected piece of the word is a skin. Its shape alone sets the intervals between its pitches.
					{/if}
				</p>
			</div>
			<div>
				<span class="field-label" id="gs-strike">Strike</span>
				<div class="keys" role="group" aria-labelledby="gs-strike">
					{#each status?.letters ?? [] as letter, i (i)}
						<button
							type="button"
							class="key"
							class:lit={struckAt === i}
							aria-disabled={!letter.pitches.length}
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
				<p class="note">
					{#if struck?.pitches.length}
						{struck.name}: {struck.pitches.slice(0, 3).map(hz).join(', ')} …
					{:else}
						Or strike the letters themselves. Where you hit changes the sound.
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
		{:else}
			<div>
				<label class="field-label" for="gs-text">Word</label>
				<input
					id="gs-text"
					class="text"
					bind:value={text}
					maxlength="12"
					autocomplete="off"
					spellcheck="false"
				/>
				<div class="words" role="group" aria-label="Suggestions">
					{#each words as word (word)}
						<button
							type="button"
							class="chip"
							aria-pressed={text === word}
							onclick={() => (text = word)}>{word}</button
						>
					{/each}
				</div>
			</div>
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
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.field-label {
		display: block;
		margin-bottom: var(--space-2);
		font-size: var(--text-small);
		font-weight: 520;
	}

	.text {
		width: 100%;
		padding: var(--space-2) var(--space-3);
		border: var(--hairline) solid var(--line-control);
		border-radius: var(--radius-m);
		background: var(--bg);
		color: var(--fg);
		font-size: 1.125rem;
		font-weight: 560;
		letter-spacing: -0.02em;
	}

	.text:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.words {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		margin-top: var(--space-3);
	}

	.chip {
		padding: 2px var(--space-3);
		border: var(--hairline) solid var(--line);
		border-radius: 999px;
		background: none;
		color: var(--fg-2);
		font-size: 0.75rem;
		transition:
			border-color var(--duration-2) var(--ease-out),
			color var(--duration-2) var(--ease-out);
	}

	.chip:hover,
	.chip[aria-pressed='true'] {
		border-color: var(--fg);
		color: var(--fg);
	}

	@media (forced-colors: active) {
		.chip[aria-pressed='true'] {
			border-color: Highlight;
			color: Highlight;
			forced-color-adjust: none;
		}
	}
</style>
