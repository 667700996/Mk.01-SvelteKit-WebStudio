<!--
	Holo Cascade — an incompressible fluid solved on the GPU every frame, both ways.

	Write asks it for a word: it runs the fluid, traces the error back through the
	flow, and so finds the forces that make a bar of ink flow into that word. Drag
	through the ink and it plans again from the mess. Stir hands the forces to the
	pointer: move to stir, press to inject ink.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { GradientCheck } from '$lib/engine/fluid/inverse';
	import { createFluidScene, type FluidParams, type FluidScene } from '$lib/engine/fluid/scene';
	import {
		createWritingScene,
		type WritingParams,
		type WritingScene,
		type WritingStatus
	} from '$lib/engine/fluid/writing';
	import { mountScene } from '$lib/engine/gl';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import Toggle from '../controls/Toggle.svelte';

	type Mode = 'write' | 'stir';
	const modes = [
		{ value: 'write', label: 'Write' },
		{ value: 'stir', label: 'Stir' }
	] as const;
	const words = ['FLUID', 'HELLO', 'MK.01', 'INK', '물결'];

	const fluidDefaults: FluidParams = {
		iterations: 24,
		curl: 28,
		fade: 0.9,
		radius: 0.22,
		showVelocity: false
	};
	const writingDefaults: WritingParams = { word: 'FLUID', pace: 9, showForces: false };

	let mode = $state<Mode>('write');
	let fluid = $state<FluidParams>({ ...fluidDefaults });
	let writing = $state<WritingParams>({ ...writingDefaults });
	let stirring: FluidScene | null = null;
	let writer: WritingScene | null = null;

	let unsupported = $state<string | null>(null);
	let paused = $state(false);
	let fps = $state(0);
	let grid = $state('');
	let status = $state<WritingStatus | null>(null);
	let gradient = $state<GradientCheck | 'busy' | null>(null);

	/** Each mode has its own canvas: a canvas keeps the first context it is given. */
	const run =
		(mode: Mode): Attachment<HTMLCanvasElement> =>
		(canvas) =>
			untrack(() => {
				const stop = mountScene<FluidScene | WritingScene>(
					canvas,
					() =>
						mode === 'stir'
							? (stirring = createFluidScene(canvas, fluid, {
									onStats: (f, g) => {
										fps = f;
										grid = g;
									}
								}))
							: (writer = createWritingScene(canvas, writing, {
									onStats: (f) => (fps = f),
									onStatus: (s) => (status = s),
									onError: (reason) => {
										writer = null;
										unsupported = reason;
									}
								})),
					{
						start: () => (paused = false),
						lost: () => {
							stirring = writer = null;
							status = gradient = null;
							paused = true;
							fps = 0;
						},
						fail: (reason) => (unsupported = reason)
					}
				);
				return () => {
					stop();
					stirring = writer = null;
					status = gradient = unsupported = null;
					paused = false;
					fps = 0;
				};
			});

	$effect(() => {
		void [fluid.iterations, fluid.curl, fluid.fade, fluid.radius, fluid.showVelocity];
		stirring?.wake();
	});

	$effect(() => {
		void [writing.pace, writing.showForces];
		writer?.wake();
	});

	// Debounced: a new word forgets every force found for the last one.
	let timer = 0;
	const write = (word: string, delay = 0) => {
		writing.word = word;
		gradient = null;
		clearTimeout(timer);
		timer = window.setTimeout(() => writer?.write(word.trim()), delay);
	};
	$effect(() => () => clearTimeout(timer));

	const check = async () => {
		if (!writer || !ready || gradient === 'busy') return;
		const mine = writer;
		gradient = 'busy';
		const answer = await mine.check().catch(() => null);
		// Another word cleared the note, and the answer belongs to the last one.
		if (mine === writer && gradient === 'busy') gradient = answer;
	};

	function reset() {
		if (mode === 'stir') return void Object.assign(fluid, fluidDefaults);
		Object.assign(writing, writingDefaults);
		write(writingDefaults.word);
	}

	const isDefault = $derived(
		mode === 'stir'
			? (Object.keys(fluidDefaults) as (keyof FluidParams)[]).every(
					(k) => fluid[k] === fluidDefaults[k]
				)
			: (Object.keys(writingDefaults) as (keyof WritingParams)[]).every(
					(k) => writing[k] === writingDefaults[k]
				)
	);

	// Passes per frame: splat ×2, curl, vorticity, divergence, damp, n × Jacobi, project, advect ×2, display.
	const passes = $derived(10 + fluid.iterations);

	const percent = (v: number) => `${Math.round(v * 100)}%`;
	const ready = $derived(status?.phase === 'playing');
	const running = $derived(status?.running ?? true);
	const readout = $derived.by(() => {
		if (mode === 'stir') return fluid.showVelocity ? 'Field / velocity' : 'Field / dye';
		if (!status) return 'Write';
		if (status.phase === 'blank') return 'Write / no word';
		if (status.phase === 'smearing') return 'Write / your hand';
		if (status.phase === 'planning') {
			const goal = status.attempt < status.ready ? status.ready : status.attempts;
			return `Planning / attempt ${status.attempt} of ${goal}`;
		}
		const step = Math.floor(status.step);
		if (step === status.steps) return 'Flow / the word';
		return step < status.steps ? `Flow / step ${step} of ${status.steps}` : 'Flow / drifting';
	});
	const word = $derived(writing.word.trim());
	/** What the scene is writing, which a word half typed is not yet. */
	const announcement = $derived.by(() => {
		if (unsupported) return '';
		if (!status || status.phase === 'blank') return 'Type a word for the ink to write.';
		if (status.phase !== 'playing')
			return `Finding the forces that make the ink write “${status.word}”.`;
		return status.correlation === null || status.correlation > 0.85
			? `The ink flows into the word “${status.word}”.`
			: `The ink gets no closer than this to “${status.word}”.`;
	});
	const moment = $derived.by(() => {
		if (!status || status.step === status.steps) return 'The word';
		return status.step < status.steps
			? `Step ${Math.floor(status.step)} of ${status.steps}`
			: 'Drifting, after the word';
	});
	/** Where the middle of the thumb stands at a step: a thumb's width short of the full track. */
	const along = (step: number) => {
		const share = step / (status?.length ?? 1);
		return `calc(0.375rem + (100% - 0.75rem) * ${share.toFixed(4)})`;
	};
	const apart = (g: GradientCheck) => Math.abs(g.measured / g.adjoint - 1);
</script>

<Instrument
	label="Fluid simulation viewport"
	hudLeft={readout}
	hudRight={!fps ? '-- fps' : mode === 'stir' ? `${fps} fps · ${passes} passes` : `${fps} fps`}
	{unsupported}
	{paused}
	onreset={reset}
	resetDisabled={isDefault}
>
	{#snippet stage()}
		{#key mode}
			<canvas class={mode} {@attach run(mode)} aria-hidden="true"></canvas>
		{/key}
		{#if mode === 'stir'}
			<p class="sr-only">
				A real-time fluid simulation. Move the pointer through it to stir the ink.
			</p>
		{:else}
			<p class="sr-only" aria-live="polite">{announcement}</p>
			{#if status && !unsupported && status.phase !== 'blank'}
				<div class="transport">
					<button
						type="button"
						class="play"
						onclick={() => (running ? writer?.pause() : writer?.play())}
						disabled={!ready}
						aria-label={running ? 'Pause' : 'Play'}
					>
						<svg viewBox="0 0 16 16" aria-hidden="true">
							{#if running}
								<path d="M4 3h3v10H4zM9 3h3v10H9z" />
							{:else}
								<path d="M4 2.5v11l9-5.5z" />
							{/if}
						</svg>
					</button>
					{#if ready}
						<div class="track" style:--word={along(status.steps)}>
							<input
								type="range"
								aria-label="Time"
								aria-valuetext={moment}
								min={0}
								max={status.length}
								step={0.5}
								value={status.step}
								style:--fill={along(status.step)}
								oninput={(event) => writer?.seek(event.currentTarget.valueAsNumber)}
							/>
						</div>
					{:else}
						<progress
							max={status.ready}
							value={status.phase === 'planning' ? status.attempt : 0}
							aria-label="Attempts at the word"
						></progress>
					{/if}
				</div>
			{/if}
		{/if}
	{/snippet}

	{#snippet controls()}
		<Segmented name="fl-mode" legend="Mode" options={modes} bind:value={mode} />
		{#if mode === 'write'}
			<div>
				<label class="field-label" for="fl-word">Word</label>
				<input
					id="fl-word"
					class="text"
					value={writing.word}
					oninput={(event) => write(event.currentTarget.value, 250)}
					maxlength="8"
					autocomplete="off"
					spellcheck="false"
				/>
				<div class="words" role="group" aria-label="Suggestions">
					{#each words as suggestion (suggestion)}
						<button
							type="button"
							class="chip"
							aria-pressed={word === suggestion}
							onclick={() => write(suggestion)}>{suggestion}</button
						>
					{/each}
				</div>
				<p class="note">Up to eight letters. Or drag across the ink: it finds its way back.</p>
			</div>
			<Range
				id="fl-pace"
				label="Steps per second"
				bind:value={writing.pace}
				min={1}
				max={30}
				step={1}
				format={(v) => String(v)}
			/>
			<Toggle id="fl-forces" label="Show the forces" bind:checked={writing.showForces} />
			<div>
				<div class="actions">
					<button type="button" class="button button--quiet" onclick={() => writer?.restart()}>
						Restart
					</button>
					<button
						type="button"
						class="button button--quiet"
						onclick={check}
						aria-disabled={!ready || gradient === 'busy'}
					>
						Check gradient
					</button>
				</div>
				<p class="note" role="status">
					{#if gradient === 'busy'}
						Running the fluid ten more times…
					{:else if gradient}
						Adjoint: {gradient.adjoint.toPrecision(4)}. By trial: {gradient.measured.toPrecision(4)}.
						{(apart(gradient) * 100).toFixed(2)}% apart.
					{:else}
						Tests the maths: one reverse run against ten trial runs.
					{/if}
				</p>
			</div>
		{:else}
			<Range
				id="fl-iterations"
				label="Pressure iterations"
				bind:value={fluid.iterations}
				min={1}
				max={60}
				step={1}
				format={(v) => String(v)}
			/>
			<Range
				id="fl-curl"
				label="Vorticity confinement"
				bind:value={fluid.curl}
				min={0}
				max={60}
				step={1}
				format={(v) => String(v)}
			/>
			<Range
				id="fl-fade"
				label="Dissipation"
				bind:value={fluid.fade}
				min={0}
				max={4}
				step={0.05}
				format={(v) => `${v.toFixed(2)}/s`}
			/>
			<Range
				id="fl-radius"
				label="Splat radius"
				bind:value={fluid.radius}
				min={0.05}
				max={0.8}
				step={0.01}
			/>
			<Toggle id="fl-velocity" label="Show velocity field" bind:checked={fluid.showVelocity} />
			<div class="actions">
				<button type="button" class="button button--quiet" onclick={() => stirring?.burst()}
					>Burst</button
				>
				<button type="button" class="button button--quiet" onclick={() => stirring?.clear()}
					>Clear</button
				>
			</div>
		{/if}
	{/snippet}

	{#snippet telemetry()}
		{#if mode === 'write'}
			<dl>
				<div><dt>Frame rate</dt><dd>{fps || '--'} fps</dd></div>
				<div><dt>Attempts</dt><dd>{status?.attempt ?? '--'}</dd></div>
				<div><dt>Correlation</dt><dd>{status?.correlation?.toFixed(2) ?? '--'}</dd></div>
				<div><dt>Ink / word’s</dt><dd>{status?.ink ? percent(status.ink) : '--'}</dd></div>
				<div><dt>Forces found</dt><dd>{status?.unknowns.toLocaleString('en') || '--'}</dd></div>
				<div><dt>Solver grid</dt><dd>{status?.grid || '--'}</dd></div>
			</dl>
		{:else}
			<dl>
				<div><dt>Frame rate</dt><dd>{fps || '--'} fps</dd></div>
				<div><dt>GPU passes</dt><dd>{passes} / frame</dd></div>
				<div><dt>Velocity grid</dt><dd>{grid.split(' / ')[0] || '--'}</dd></div>
				<div><dt>Dye grid</dt><dd>{grid.split(' / ')[1] || '--'}</dd></div>
			</dl>
		{/if}
	{/snippet}
</Instrument>

<style>
	/* A finger that moves up or down is on its way through the page. */
	canvas.write {
		touch-action: pan-y;
	}

	.button[aria-disabled='true'] {
		opacity: 0.4;
		cursor: default;
	}

	.actions {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(6rem, auto));
		gap: var(--space-2);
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

	.note {
		margin-top: var(--space-3);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.transport {
		position: absolute;
		inset: auto var(--space-4) var(--space-3);
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-1) var(--space-3) var(--space-1) var(--space-1);
		border-radius: 999px;
		background: var(--veil);
		-webkit-backdrop-filter: blur(10px);
		backdrop-filter: blur(10px);
	}

	.play {
		display: grid;
		flex: none;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border: 0;
		border-radius: 50%;
		background: none;
		color: var(--fg);
	}

	.play:disabled {
		opacity: 0.4;
	}

	.play svg {
		width: 1rem;
		height: 1rem;
		fill: currentColor;
	}

	.track {
		position: relative;
		flex: 1;
		height: 1.5rem;
	}

	/* Where the ink is the word. */
	.track::before {
		content: '';
		position: absolute;
		inset: 25% auto 25% var(--word);
		width: 2px;
		border-radius: 1px;
		background: var(--accent);
	}

	.track input {
		--track: 2px;
		position: relative;
		display: block;
		width: 100%;
		height: 1.5rem;
		margin: 0;
		background: transparent;
		appearance: none;
		-webkit-appearance: none;
		cursor: pointer;
	}

	.track input::-webkit-slider-runnable-track {
		height: var(--track);
		background: linear-gradient(to right, var(--fg) var(--fill), var(--line-strong) var(--fill));
	}

	.track input::-moz-range-track {
		height: var(--track);
		background: linear-gradient(to right, var(--fg) var(--fill), var(--line-strong) var(--fill));
	}

	.track input::-webkit-slider-thumb {
		width: 0.75rem;
		height: 0.75rem;
		margin-top: calc((var(--track) - 0.75rem) / 2);
		border: 0;
		border-radius: 50%;
		background: var(--fg);
		-webkit-appearance: none;
	}

	.track input::-moz-range-thumb {
		width: 0.75rem;
		height: 0.75rem;
		border: 0;
		border-radius: 50%;
		background: var(--fg);
	}

	progress {
		flex: 1;
		height: 2px;
		border: 0;
		background: var(--line-strong);
		appearance: none;
		-webkit-appearance: none;
	}

	progress::-webkit-progress-bar {
		background: var(--line-strong);
	}

	progress::-webkit-progress-value {
		background: var(--fg);
	}

	progress::-moz-progress-bar {
		background: var(--fg);
	}
</style>
