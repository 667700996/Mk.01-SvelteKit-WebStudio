<!--
	Sonic Orbit — a generative synthesiser whose live spectrum drives 16,384
	GPU-instanced particles. Every sound is synthesised at runtime; the
	sequencer below is the score, and it's editable while it plays.
-->
<script lang="ts">
	import { onMount } from 'svelte';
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
	import type { ScaleName } from '$lib/engine/audio/theory';
	import { mountScene } from '$lib/engine/gl';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Segmented from '../controls/Segmented.svelte';

	const defaults: EngineSettings = { tempo: 112, scale: 'lydian', density: 0.45, seed: 0x2a, swing: 0.08 };
	let settings = $state<EngineSettings>({ ...defaults });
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
	let canvas: HTMLCanvasElement;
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

	onMount(() => {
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
			void engine?.dispose();
		};
	});

	// Settings flow into the running engine; density regenerates the score.
	// Reactive reads come first: `engine` is a plain variable, and an effect that
	// returned before reading `settings` would never run again.
	$effect(() => {
		const { tempo, scale, swing } = settings;
		if (!engine) return;
		Object.assign(engine.settings, { tempo, scale, swing });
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
			engine = new GenerativeEngine($state.snapshot(settings));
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
		if (engine.playing) {
			engine.stop();
			playing = false;
			step = -1;
		} else {
			await engine.start();
			playing = true;
			latency = (engine.ctx.baseLatency + (engine.ctx.outputLatency || 0)) * 1000;
			scene?.pulse();
		}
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
		settings.tempo === defaults.tempo &&
			settings.scale === defaults.scale &&
			settings.density === defaults.density &&
			settings.swing === defaults.swing
	);

	function reset() {
		Object.assign(settings, { ...defaults, seed: settings.seed });
		lastDensity = defaults.density;
		patterns = patternsFor(defaults.density, settings.seed);
	}

	const voiceLabel: Record<Voice, string> = { kick: 'Kick', hat: 'Hat', bass: 'Bass', bell: 'FM bell' };
</script>

<Instrument
	label="Audio-reactive particle viewport"
	hudLeft={playing ? `Bar ${bar + 1} · step ${String(step + 1).padStart(2, '0')}` : 'Silent / idle spectrum'}
	hudRight={fps ? `${fps} fps` : '-- fps'}
	{unsupported}
	{paused}
	onreset={reset}
	resetDisabled={isDefault}
	aspect="16 / 11"
>
	{#snippet stage()}
		<canvas bind:this={canvas} aria-hidden="true"></canvas>
		<p class="sr-only">Particles orbiting in rings that swell with the frequency spectrum of the music.</p>
		<div class="transport">
			<button type="button" class="button" aria-pressed={playing} onclick={toggle}>
				<span class="glyph" aria-hidden="true">{playing ? '■' : '▶'}</span>
				{playing ? 'Stop' : 'Play generative score'}
			</button>
		</div>
	{/snippet}

	{#snippet controls()}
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
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Frame rate</dt><dd>{fps || '--'} fps</dd></div>
			<div><dt>Last note</dt><dd>{lastNote === null ? '--' : noteName(lastNote)}</dd></div>
			<div><dt>Output latency</dt><dd>{latency === null ? '--' : `${latency.toFixed(1)} ms`}</dd></div>
			<div><dt>Sample rate</dt><dd>{sampleRate ? `${(sampleRate / 1000).toFixed(1)} kHz` : '--'}</dd></div>
			<div><dt>Particles</dt><dd>{particles ? particles.toLocaleString('en') : '--'}</dd></div>
			<div><dt>Draw calls</dt><dd>1 / frame</dd></div>
		</dl>
	{/snippet}
</Instrument>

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
