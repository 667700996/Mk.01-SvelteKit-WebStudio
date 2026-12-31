<!--
	Sonic Orbit — sound that can be looked at.

	Score is a generative synthesiser whose live spectrum drives 16,384
	GPU-instanced particles. Every sound is synthesised at runtime; the
	sequencer below is the score, and it's editable while it plays. Word looks
	for a sound whose picture, time across and pitch upwards, is the word you
	typed, sings it, and draws what it hears.
-->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import {
		GenerativeEngine,
		patternsFor,
		STEPS,
		VOICES,
		type EngineSettings,
		type Patterns,
		type Voice
	} from '$lib/engine/audio/engine';
	import { createOrbitScene, type OrbitScene } from '$lib/engine/audio/orbit';
	import type { RingParams, RingScene, RingStatus } from '$lib/engine/audio/ring';
	import type { ScaleName } from '$lib/engine/audio/theory';
	import { mountScene } from '$lib/engine/gl';
	import { follow, say } from '../address';
	import { putDown } from '../made.svelte';
	import { save } from '../save';
	import { forgetWord, lastWord } from '../word';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import Toggle from '../controls/Toggle.svelte';
	import WordField from '../controls/WordField.svelte';

	type Show = 'score' | 'word';
	const shows = [
		{ value: 'score', label: 'Score' },
		{ value: 'word', label: 'A word' }
	] as const;
	let show = $state<Show>('score');
	// A link can open the word: /labs/sonic-orbit#sung
	follow((said, first) => {
		if (said.sung !== undefined) turnTo('word', false);
		else if (!first) turnTo('score', false);
	});
	function turnTo(next: Show, aloud = true) {
		if (next !== show) stop();
		show = next;
		if (aloud) say({ sung: next === 'word' ? '' : undefined, word: lastWord() || undefined });
	}

	type Settings = Omit<EngineSettings, 'band'>;
	const defaults: Settings = { tempo: 112, scale: 'lydian', density: 0.45, seed: 0x2a, swing: 0.08 };
	let settings = $state<Settings>({ ...defaults });
	let patterns = $state<Patterns>(patternsFor(defaults.density, defaults.seed));
	let playing = $state(false);
	let step = $state(-1);
	let bar = $state(0);
	let lastNote = $state<number | null>(null);
	let fps = $state(0);
	let particles = $state(0);
	let latency = $state<number | null>(null);
	let sampleRate = $state<number | null>(null);
	let unsupported = $state<string | null>(null);
	let paused = $state(false);
	let scene: OrbitScene | null = null;
	let engine: GenerativeEngine | null = null;
	let spectrum: Uint8Array<ArrayBuffer> | null = null;

	const scaleOptions: { value: ScaleName; label: string }[] = [
		{ value: 'lydian', label: 'Lydian' },
		{ value: 'dorian', label: 'Dorian' },
		{ value: 'aeolian', label: 'Aeolian' },
		{ value: 'pentatonic', label: 'Penta' }
	];

	const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
	const noteName = (midi: number) => `${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;

	const runOrbit: Attachment<HTMLCanvasElement> = (canvas) => {
		const count = matchMedia('(max-width: 48rem)').matches ? 8192 : 16384;
		const readSpectrum = () => {
			if (!engine?.playing || !spectrum) return null;
			engine.analyser.getByteFrequencyData(spectrum);
			return spectrum;
		};
		const unmount = mountScene(
			canvas,
			() =>
				createOrbitScene(canvas, readSpectrum, {
					count,
					onStats: (f, n) => {
						fps = f;
						particles = n;
					}
				}),
			{
				start: (started) => {
					scene = started;
					paused = false;
				},
				lost: () => {
					// The music is not on the GPU: it plays on.
					scene = null;
					paused = true;
					fps = 0;
				},
				fail: (reason) => (unsupported = reason)
			}
		);
		return () => {
			unmount();
			scene = null;
			unsupported = null;
			paused = false;
			fps = 0;
		};
	};
	onMount(() => () => {
		void engine?.dispose();
		engine = null;
	});

	// Word ----------------------------------------------------------------------

	const wordDefaults: RingParams & { band: boolean } = { word: 'LIGHT', voice: 'solid', band: false };
	const voices = [
		{ value: 'solid', label: 'Every pitch' },
		{ value: 'note', label: 'One note' }
	] as const;
	const words = ['LIGHT', 'SOUND', 'Mk.01', 'Quartz', '소리'];
	let sung = $state({ ...wordDefaults });
	let ring: RingScene | null = null;
	let status = $state<RingStatus | null>(null);
	let sound: Float32Array<ArrayBuffer> | null = null;
	let spoken = $state('');
	const RATE = 48000;
	/** What the best known pattern of holes leaves of an endless solid sheet. */
	const LATTICE_MISS = 0.371;

	/** The ring is fetched when it is asked for: the score has no use for it. */
	const runRing: Attachment<HTMLCanvasElement> = (canvas) =>
		untrack(() => {
			let gone = false;
			let unmount = () => {};
			import('$lib/engine/audio/ring').then(
				({ createRingScene }) => {
					if (gone) return;
					const playingNow = () =>
						engine?.playing && sound
							? {
									scope: engine.scope,
									sung: engine.sung,
									round: engine.round,
									alone: engine.alone
								}
							: null;
					unmount = mountScene(
						canvas,
						() =>
							(ring = createRingScene(canvas, sung, playingNow, {
								onStatus(s) {
									const turned = s.phase !== status?.phase || s.word !== status.word || s.voice !== status.voice;
									const heard = s.heard !== null && status?.heard === null;
									status = s;
									if (turned || heard) speak(s);
								},
								onSound(samples) {
									sound = samples;
									engine?.sing(samples, RATE);
								},
								onStats: (f) => (fps = f)
							})),
						{
							start: () => (paused = false),
							lost() {
								ring = null;
								paused = true;
								fps = 0;
							},
							fail: (reason) => (unsupported = reason)
						}
					);
				},
				() => (unsupported = 'The ring failed to load. Reload the page to try again.')
			);
			return () => {
				gone = true;
				unmount();
				ring = null;
				sound = null;
				engine?.sing(null, RATE);
				clearTimeout(speaking);
				status = unsupported = null;
				spoken = '';
				paused = false;
				fps = 0;
			};
		});

	// Debounced: every word is a search of its own.
	let timer = 0;
	const seek = (next: Partial<typeof sung>, delay = 0) => {
		Object.assign(sung, next);
		clearTimeout(timer);
		timer = window.setTimeout(() => ring?.find(), delay);
	};
	$effect(() => () => clearTimeout(timer));

	/** A search is only worth a word when it takes a while: someone may still be typing. */
	let speaking = 0;
	function speak(s: RingStatus) {
		clearTimeout(speaking);
		if (s.phase !== 'finding') spoken = standing(s);
		else speaking = window.setTimeout(() => (spoken = standing(s)), 1500);
	}

	const percent = (share: number | null | undefined) =>
		share === null || share === undefined ? '--' : `${(100 * share).toFixed(1)}%`;
	function standing({ phase, word, miss, heard }: RingStatus) {
		if (phase === 'blank') return 'Type a word to sing.';
		if (phase === 'failed') return `No sound was found for “${word}”.`;
		if (phase === 'finding') return `Looking for a sound that looks like “${word}”.`;
		if (heard !== null) return `Heard “${word}”, ${percent(heard)} off the drawing.`;
		return `The sound of “${word}” is ready, ${percent(miss)} off the drawing.`;
	}
	$effect(() => {
		if (status?.phase !== 'ready' || status.miss === null) return;
		const { word, miss, heard } = status;
		putDown(
			'Sound',
			word,
			`${percent(heard ?? miss)} off the drawing${heard === null ? '' : ', as heard'}. The best pattern known is ${percent(LATTICE_MISS)} off a solid sheet`
		);
	});
	const wordReadout = $derived.by(() => {
		if (!status) return 'Word';
		if (status.phase === 'blank') return 'Word / none';
		if (status.phase === 'failed') return 'Word / no sound found';
		if (status.phase === 'finding') return `Finding a sound / round ${status.round}`;
		return playing ? 'Lit where it is heard' : 'Sound / found';
	});

	/** A sound file any other program can look at, with no more samples than the word needs. */
	function saveSound() {
		if (!sound || status?.phase !== 'ready') return;
		const FEWER = 6;
		const kept = sound.filter((_, i) => i % FEWER === 0);
		const rate = RATE / FEWER;
		const peak = kept.reduce((most, s) => Math.max(most, Math.abs(s)), 0);
		const file = new DataView(new ArrayBuffer(44 + 2 * kept.length));
		const text = (at: number, letters: string) =>
			[...letters].forEach((letter, i) => file.setUint8(at + i, letter.charCodeAt(0)));
		text(0, 'RIFF');
		file.setUint32(4, 36 + 2 * kept.length, true);
		text(8, 'WAVEfmt ');
		file.setUint32(16, 16, true);
		file.setUint16(20, 1, true);
		file.setUint16(22, 1, true);
		file.setUint32(24, rate, true);
		file.setUint32(28, 2 * rate, true);
		file.setUint16(32, 2, true);
		file.setUint16(34, 16, true);
		text(36, 'data');
		file.setUint32(40, 2 * kept.length, true);
		kept.forEach((s, i) => file.setInt16(44 + 2 * i, Math.round((s / peak) * 32000), true));
		save(file.buffer as ArrayBuffer, 'audio/wav', 'mk01-word.wav');
	}

	// Both ----------------------------------------------------------------------

	// Settings flow into the running engine; density regenerates the score.
	// Reactive reads come first: `engine` is a plain variable, and an effect that
	// returned before reading `settings` would never run again.
	$effect(() => {
		const { tempo, scale, swing } = settings;
		const band = show === 'score' || sung.band;
		if (!engine) return;
		Object.assign(engine.settings, { tempo, scale, swing, band });
	});

	let lastDensity = defaults.density;
	$effect(() => {
		if (settings.density === lastDensity) return;
		lastDensity = settings.density;
		patterns = patternsFor(settings.density, settings.seed);
	});

	$effect(() => {
		const score = patterns;
		if (engine) engine.patterns = score;
	});

	async function toggle() {
		if (typeof AudioContext === 'undefined') {
			unsupported = 'The Web Audio API is not available in this browser.';
			return;
		}
		if (!engine) {
			engine = new GenerativeEngine({
				...$state.snapshot(settings),
				band: show === 'score' || sung.band
			});
			engine.patterns = patterns;
			spectrum = new Uint8Array(engine.analyser.frequencyBinCount);
			sampleRate = engine.ctx.sampleRate;
			engine.onStep = (event) => {
				step = event.step;
				bar = event.bar;
				if (event.note !== null) lastNote = event.note;
				if (event.voices.includes('kick')) scene?.pulse();
			};
		}
		if (engine.playing) stop();
		else {
			// From the beginning, and nothing twice.
			engine.sing(show === 'word' ? sound : null, RATE);
			await engine.start();
			playing = true;
			latency = (engine.ctx.baseLatency + (engine.ctx.outputLatency || 0)) * 1000;
			scene?.pulse();
			ring?.wake();
		}
	}

	function stop() {
		engine?.stop();
		playing = false;
		step = -1;
	}

	function reseed() {
		settings.seed = Math.floor(Math.random() * 0xffff);
		engine?.reseed(settings.seed);
		patterns = patternsFor(settings.density, settings.seed);
	}

	function flip(voice: Voice, index: number) {
		patterns[voice][index] = !patterns[voice][index];
	}

	const isDefault = $derived(
		(show === 'score' ||
			(sung.word === wordDefaults.word &&
				sung.voice === wordDefaults.voice &&
				sung.band === wordDefaults.band)) &&
			settings.tempo === defaults.tempo &&
			settings.scale === defaults.scale &&
			settings.density === defaults.density &&
			settings.swing === defaults.swing
	);

	function reset() {
		Object.assign(settings, { ...defaults, seed: settings.seed });
		lastDensity = defaults.density;
		patterns = patternsFor(defaults.density, settings.seed);
		if (show === 'score') return;
		forgetWord();
		seek({ ...wordDefaults });
	}

	const voiceLabel: Record<Voice, string> = { kick: 'Kick', hat: 'Hat', bass: 'Bass', bell: 'FM bell' };
</script>

<Instrument
	label={show === 'word' ? 'A word in its own sound' : 'Audio-reactive particle viewport'}
	hudLeft={show === 'word' ? wordReadout : playing ? `Bar ${bar + 1} · step ${String(step + 1).padStart(2, '0')}` : 'Silent / idle spectrum'}
	hudRight={fps ? `${fps} fps` : '-- fps'}
	{unsupported}
	{paused}
	onreset={reset}
	resetDisabled={isDefault}
	aspect="16 / 11"
>
	{#snippet stage()}
		{#if show === 'word'}
			<canvas class="ring" {@attach runRing} aria-hidden="true"></canvas>
			<p class="sr-only" aria-live="polite">{unsupported ? '' : spoken}</p>
		{:else}
			<canvas {@attach runOrbit} aria-hidden="true"></canvas>
			<p class="sr-only">Particles orbiting in rings that swell with the frequency spectrum of the music.</p>
		{/if}
		<div class="transport">
			<button type="button" class="button" aria-pressed={playing} onclick={toggle}>
				<span class="glyph" aria-hidden="true">{playing ? '■' : '▶'}</span>
				{playing ? 'Stop' : show === 'word' ? 'Sing the word' : 'Play generative score'}
			</button>
		</div>
	{/snippet}

	{#snippet controls()}
		<Segmented name="so-show" legend="Show" options={shows} bind:value={() => show, turnTo} />
		{#if show === 'word'}
			<WordField
				id="so-word"
				medium="Sound"
				value={sung.word}
				{words}
				onword={(word, delay) => seek({ word }, delay)}
			>
				Up to eight letters, sung in three seconds. Across is time, upwards is pitch.
			</WordField>
			<div>
				<Segmented
					name="so-voice"
					legend="Sing it on"
					options={voices}
					bind:value={() => sung.voice, (voice) => seek({ voice })}
				/>
				<p class="note" style:--lines={5}>
					{#if sung.voice === 'solid'}
						No sound can fill a letter: where its picture is even, it has a hole for every cell. The holes
						cost least when they stand on triangles, as the whirls in a superconductor do.
					{:else}
						A single A and its overtones, 3 to 24. The holes fall between them, and the word comes out
						clean.
					{/if}
				</p>
			</div>
			<Toggle id="so-band" label="Score underneath" bind:checked={sung.band} />
			<div>
				<button
					type="button"
					class="button button--quiet"
					onclick={saveSound}
					aria-disabled={status?.phase !== 'ready'}>Save as WAV</button
				>
				<p class="note">Open it in any program that shows spectrograms: the word is in there.</p>
			</div>
		{/if}
		{#if show === 'score' || sung.band}
		<Range
			id="so-tempo"
			label="Tempo"
			bind:value={settings.tempo}
			min={70}
			max={160}
			step={1}
			format={(v) => `${v} BPM`}
		/>
		<Range
			id="so-density"
			label="Density"
			bind:value={settings.density}
			min={0}
			max={1}
			step={0.05}
		/>
		<Range
			id="so-swing"
			label="Swing"
			bind:value={settings.swing}
			min={0}
			max={0.3}
			step={0.01}
			format={(v) => `${Math.round(v * 100)}%`}
		/>
		<Segmented
			name="so-scale"
			legend="Mode"
			options={scaleOptions}
			bind:value={settings.scale}
		/>
		<div class="seed">
			<span class="label tabular">Seed {settings.seed.toString(16).padStart(4, '0')}</span>
			<button type="button" class="button button--quiet" onclick={reseed}>New seed</button>
		</div>
		{/if}
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Frame rate</dt><dd>{fps || '--'} fps</dd></div>
			{#if show === 'word'}
				<div><dt>Off the drawing</dt><dd>{percent(status?.miss)}</dd></div>
				{#if sung.voice === 'solid'}
					<div><dt>Endless sheet, at best</dt><dd>{percent(LATTICE_MISS)}</dd></div>
					<div><dt>Holes in the ink</dt><dd>{status?.holes ? status.holes.holes.toLocaleString('en') : '--'}</dd></div>
					<div><dt>Cells of ink</dt><dd>{status?.holes ? Math.round(status.holes.cells).toLocaleString('en') : '--'}</dd></div>
				{/if}
				<div><dt>Heard</dt><dd>{sung.band ? 'with the score' : `${percent(status?.heard)} off`}</dd></div>
				<div><dt>Found in</dt><dd>{status?.phase === 'ready' ? `${status.took.toFixed(1)} s` : '--'}</dd></div>
			{:else}
			<div><dt>Last note</dt><dd>{lastNote === null ? '--' : noteName(lastNote)}</dd></div>
			<div><dt>Output latency</dt><dd>{latency === null ? '--' : `${latency.toFixed(1)} ms`}</dd></div>
			<div><dt>Sample rate</dt><dd>{sampleRate ? `${(sampleRate / 1000).toFixed(1)} kHz` : '--'}</dd></div>
			<div><dt>Particles</dt><dd>{particles ? particles.toLocaleString('en') : '--'}</dd></div>
			<div><dt>Draw calls</dt><dd>1 / frame</dd></div>
			{/if}
		</dl>
	{/snippet}
</Instrument>

{#if show === 'score' || sung.band}
<section class="sequencer" aria-labelledby="sequencer-title">
	<div class="sequencer-head">
		<h2 id="sequencer-title" class="label">Score — Euclidean patterns, editable</h2>
		<p class="label">{STEPS} steps · {VOICES.length} voices</p>
	</div>
	<div class="rows">
		{#each VOICES as voice (voice)}
			<div class="row" role="group" aria-label={voiceLabel[voice]}>
				<span class="voice label">{voiceLabel[voice]}</span>
				<div class="steps">
					{#each patterns[voice] as on, index}
						<button
							type="button"
							class="cell"
							class:beat={index % 4 === 0}
							class:now={index === step}
							aria-pressed={on}
							aria-label="{voiceLabel[voice]}, step {index + 1}"
							onclick={() => flip(voice, index)}
						></button>
					{/each}
				</div>
			</div>
		{/each}
	</div>
</section>
{/if}

<style>
	.transport {
		position: absolute;
		left: 50%;
		bottom: var(--space-5);
		translate: -50% 0;
	}

	.transport .button {
		gap: var(--space-3);
	}

	.note {
		min-height: calc(var(--lines, 1) * 1lh);
		margin-top: var(--space-2);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.button[aria-disabled='true'] {
		opacity: 0.5;
	}

	canvas {
		touch-action: pan-y;
	}

	.glyph {
		font-size: 0.7em;
	}

	.seed {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-3);
	}

	.sequencer {
		margin-top: var(--gutter);
		border: var(--hairline) solid var(--line);
		border-radius: var(--radius-l);
	}

	.sequencer-head {
		display: flex;
		justify-content: space-between;
		gap: var(--space-4);
		padding: var(--space-4) var(--space-5);
		border-bottom: var(--hairline) solid var(--line);
	}

	.rows {
		padding: var(--space-4) var(--space-5);
		display: grid;
		gap: var(--space-2);
	}

	.row {
		display: grid;
		grid-template-columns: 6rem minmax(0, 1fr);
		align-items: center;
		gap: var(--space-4);
	}

	.steps {
		display: grid;
		grid-template-columns: repeat(16, minmax(0, 1fr));
		gap: 4px;
	}

	.cell {
		height: 1.75rem;
		min-width: 0;
		border: var(--hairline) solid var(--line);
		border-radius: var(--radius-s);
		background: transparent;
		transition:
			background-color var(--duration-1) var(--ease-out),
			border-color var(--duration-1) var(--ease-out),
			transform var(--duration-1) var(--ease-out);
	}

	.cell.beat {
		border-color: var(--line-strong);
	}

	.cell:hover {
		border-color: var(--fg);
	}

	.cell[aria-pressed='true'] {
		border-color: var(--fg);
		background: var(--fg);
	}

	.cell.now {
		transform: scaleY(1.12);
		border-color: var(--accent);
	}

	.cell.now[aria-pressed='true'] {
		background: var(--accent);
	}

	@media (max-width: 47.99rem) {
		.row {
			grid-template-columns: 1fr;
			gap: var(--space-2);
		}

		.steps {
			grid-template-columns: repeat(8, minmax(0, 1fr));
		}

		.cell {
			height: 1.5rem;
		}

		.sequencer-head p {
			display: none;
		}
	}
</style>
