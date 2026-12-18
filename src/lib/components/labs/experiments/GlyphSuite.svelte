<!--
	Glyph Suite — a living wordmark of thousands of particles, simulated and
	drawn off the main thread. Type to morph it; the particles are re-paired
	with the new letterforms along a Hilbert curve, so they travel the shortest
	plausible way. Move through it to disturb it.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import type { FieldParams } from '$lib/engine/glyph/field';
	import { createGlyphHost, type GlyphHost } from '$lib/engine/glyph/host';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';

	const defaults = { text: 'Mk.01', weight: 720, tension: 34, turbulence: 0.35, damping: 0.06 };
	let text = $state(defaults.text);
	let weight = $state(defaults.weight);
	let field = $state<FieldParams>({
		tension: defaults.tension,
		turbulence: defaults.turbulence,
		damping: defaults.damping
	});
	let canvas: HTMLCanvasElement;
	let host: GlyphHost | null = null;
	let stats = $state<{ fps: number; simMs: number; thread: 'worker' | 'main' } | null>(null);
	let longTasks = $state(0);
	let unsupported = $state<string | null>(null);

	const words = ['Mk.01', 'Svelte', 'Signal', 'Matter', '한글', 'Hello'];

	onMount(() => {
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

		// Proof that the main thread stays free: count long tasks (> 50 ms) while here.
		let observer: PerformanceObserver | null = null;
		try {
			observer = new PerformanceObserver((list) => (longTasks += list.getEntries().length));
			observer.observe({ type: 'longtask' });
		} catch {
			// Long Tasks API unsupported (Safari, Firefox): the readout stays at zero.
		}
		return () => {
			observer?.disconnect();
			host?.destroy();
		};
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
		host?.setParams($state.snapshot(field));
	});

	const isDefault = $derived(
		text === defaults.text &&
			weight === defaults.weight &&
			field.tension === defaults.tension &&
			field.turbulence === defaults.turbulence &&
			field.damping === defaults.damping
	);

	const threadLabel = $derived(
		!stats ? '--' : stats.thread === 'worker' ? 'Web Worker' : 'main (fallback)'
	);

	function reset() {
		text = defaults.text;
		weight = defaults.weight;
		field = { tension: defaults.tension, turbulence: defaults.turbulence, damping: defaults.damping };
	}
</script>

<Instrument
	label="Particle typography viewport"
	hudLeft="Render thread / {threadLabel}"
	hudRight={stats ? `${stats.fps} fps` : '-- fps'}
	{unsupported}
	onreset={reset}
	resetDisabled={isDefault}
>
	{#snippet stage()}
		<canvas bind:this={canvas} aria-hidden="true"></canvas>
		<p class="sr-only">The word “{text}” drawn in particles that drift and reform.</p>
	{/snippet}

	{#snippet controls()}
		<div>
			<label class="field-label" for="gs-text">Word</label>
			<input id="gs-text" class="text" bind:value={text} maxlength="12" autocomplete="off" spellcheck="false" />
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

<style>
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
</style>
