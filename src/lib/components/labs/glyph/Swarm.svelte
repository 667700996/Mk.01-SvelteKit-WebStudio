<!--
	Swarm is a living wordmark of thousands of particles, simulated and drawn off
	the main thread: the particles are re-paired with new letterforms along a
	Hilbert curve, so they travel the shortest plausible way.
-->
<script lang="ts">
	import { type Snippet, untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { FieldParams } from '$lib/engine/glyph/field';
	import { createGlyphHost, type GlyphHost } from '$lib/engine/glyph/host';
	import { forgetWord } from '../word';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import WordField from '../controls/WordField.svelte';

	let { picker }: { picker: Snippet } = $props();
	let unsupported = $state<string | null>(null);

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

	const isDefault = $derived(
		text === defaults.text &&
			weight === defaults.weight &&
			field.tension === defaults.tension &&
			field.turbulence === defaults.turbulence &&
			field.damping === defaults.damping
	);
	function reset() {
		forgetWord();
		text = defaults.text;
		weight = defaults.weight;
		field = { tension: defaults.tension, turbulence: defaults.turbulence, damping: defaults.damping };
	}
</script>

<Instrument
	label="Particle typography viewport"
	hudLeft={`Render thread / ${threadLabel}`}
	hudRight={stats ? `${stats.fps} fps` : '-- fps'}
	{unsupported}
	onreset={reset}
	resetDisabled={isDefault}
>
	{#snippet stage()}
		<canvas {@attach runSwarm} aria-hidden="true"></canvas>
		<p class="sr-only">The word “{text}” drawn in particles that drift and reform.</p>
	{/snippet}

	{#snippet controls()}
		{@render picker()}
		<WordField
			id="gs-word"
			medium="Particles"
			value={text}
			{words}
			maxlength={12}
			onword={(word) => (text = word)}
		>
			Up to twelve letters. The particles find their way from one word to the next.
		</WordField>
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
	{/snippet}

	{#snippet telemetry()}
			<dl>
				<div><dt>Frame rate</dt><dd>{stats?.fps ?? '--'} fps</dd></div>
				<div><dt>Sim + draw</dt><dd>{stats ? `${stats.simMs.toFixed(2)} ms` : '--'}</dd></div>
				<div><dt>Thread</dt><dd>{stats?.thread ?? '--'}</dd></div>
				<div><dt>Long tasks</dt><dd>{longTasks}</dd></div>
			</dl>
	{/snippet}
</Instrument>
