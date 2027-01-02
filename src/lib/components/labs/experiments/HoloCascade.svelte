<!--
	Holo Cascade — an incompressible fluid solved on the GPU every frame, both ways: Write finds the
	forces that make a bar of ink flow into a word, Stir hands the forces to the pointer.
-->
<script lang="ts">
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
	import WordField from '../controls/WordField.svelte';
	import { putDown } from '../made.svelte';
	import { Stage } from '../stage.svelte';
	import { forgetWord } from '../word';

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
	const writingDefaults: WritingParams = { word: 'FLUID', pace: 7, showForces: false };

	let mode = $state<Mode>('write');
	let fluid = $state<FluidParams>({ ...fluidDefaults });
	let writing = $state<WritingParams>({ ...writingDefaults });
	let grid = $state('');
	let status = $state<WritingStatus | null>(null);
	let gradient = $state<GradientCheck | 'busy' | null>(null);

	const stirring = new Stage<FluidScene>();
	const forget = () => (status = gradient = null);
	const writer = new Stage<WritingScene>({ lost: forget, gone: forget });
	/** Each mode has its own canvas: a canvas keeps the first context it is given. */
	const run = {
		stir: stirring.mount(mountScene, (canvas) =>
			createFluidScene(canvas, fluid, { onStats: (f, g) => ([stirring.fps, grid] = [f, g]) })
		),
		write: writer.mount(mountScene, (canvas) =>
			createWritingScene(canvas, writing, {
				onStats: (f) => (writer.fps = f),
				onStatus: (s) => (status = s),
				onError: (reason) => {
					writer.scene = null;
					writer.unsupported = reason;
				}
			})
		)
	};
	const lab = $derived(mode === 'stir' ? stirring : writer);

	$effect(() => {
		void [fluid.iterations, fluid.curl, fluid.fade, fluid.radius, fluid.showVelocity];
		stirring.scene?.wake();
	});

	$effect(() => {
		void [writing.pace, writing.showForces];
		writer.scene?.wake();
	});

	// Debounced: a new word forgets every force found for the last one.
	const write = (word: string, delay = 0) => {
		writing.word = word;
		gradient = null;
		writer.later(() => writer.scene?.write(word.trim()), delay);
	};

	const check = async () => {
		const mine = writer.scene;
		if (!mine || !ready || gradient === 'busy') return;
		gradient = 'busy';
		const answer = await mine.check().catch(() => null);
		// Another word cleared the note, and the answer belongs to the last one.
		if (mine === writer.scene && gradient === 'busy') gradient = answer;
	};

	function reset() {
		if (mode === 'stir') return void Object.assign(fluid, fluidDefaults);
		Object.assign(writing, writingDefaults);
		forgetWord();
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
		if (step === status.steps) return status.written === false ? 'Flow / as near as it gets' : 'Flow / the word';
		return step < status.steps ? `Flow / step ${step} of ${status.steps}` : 'Flow / drifting';
	});
	$effect(() => {
		if (ready && status?.correlation && status.written !== null)
			putDown(
				'Ink',
				status.word,
				`The ink correlates ${status.correlation.toFixed(2)} with the drawing${status.written ? '' : ', too little to be read well'}`
			);
	});
	/** What the scene is writing, which a word half typed is not yet. */
	const announcement = $derived.by(() => {
		if (lab.unsupported) return '';
		if (!status || status.phase === 'blank') return 'Type a word for the ink to write.';
		if (status.phase !== 'playing')
			return `Finding the forces that make the ink write “${status.word}”.`;
		return status.written !== false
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
	hudRight={!lab.fps ? '-- fps' : mode === 'stir' ? `${lab.fps} fps · ${passes} passes` : `${lab.fps} fps`}
	unsupported={lab.unsupported}
	paused={lab.paused}
	onreset={reset}
	resetDisabled={isDefault}
>
	{#snippet stage()}
		{#key mode}
			<canvas class={mode} {@attach run[mode]} aria-hidden="true"></canvas>
		{/key}
		{#if mode === 'stir'}
			<p class="sr-only">
				A real-time fluid simulation. Move the pointer through it to stir the ink.
			</p>
		{:else}
			<p class="sr-only" aria-live="polite">{announcement}</p>
			{#if status && !lab.unsupported && status.phase !== 'blank'}
				<div class="transport">
					<button
						type="button"
						class="play"
						onclick={() => (running ? writer.scene?.pause() : writer.scene?.play())}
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
								oninput={(event) => writer.scene?.seek(event.currentTarget.valueAsNumber)}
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
			<WordField id="fl-word" medium="Ink" value={writing.word} {words} onword={write}>
				Up to eight letters. Or drag across the ink: it finds its way back.
			</WordField>
			{#if status?.written === false}
				<p class="note">
					The ink comes no nearer to this word. Its strokes are finer than the currents that this
					grid can hold: fewer letters come out clearer.
				</p>
			{/if}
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
					<button type="button" class="button button--quiet" onclick={() => writer.scene?.restart()}>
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
				<button type="button" class="button button--quiet" onclick={() => stirring.scene?.burst()}
					>Burst</button
				>
				<button type="button" class="button button--quiet" onclick={() => stirring.scene?.clear()}
					>Clear</button
				>
			</div>
		{/if}
	{/snippet}

	{#snippet telemetry()}
		{#if mode === 'write'}
			<dl>
				<div><dt>Frame rate</dt><dd>{lab.fps || '--'} fps</dd></div>
				<div><dt>Attempts</dt><dd>{status?.attempt ?? '--'}</dd></div>
				<div><dt>Correlation</dt><dd>{status?.correlation?.toFixed(2) ?? '--'}</dd></div>
				<div><dt>Ink / word’s</dt><dd>{status?.ink ? percent(status.ink) : '--'}</dd></div>
				<div><dt>Forces found</dt><dd>{status?.unknowns.toLocaleString('en') || '--'}</dd></div>
				<div><dt>Solver grid</dt><dd>{status?.grid || '--'}</dd></div>
			</dl>
		{:else}
			<dl>
				<div><dt>Frame rate</dt><dd>{lab.fps || '--'} fps</dd></div>
				<div><dt>GPU passes</dt><dd>{passes} / frame</dd></div>
				<div><dt>Velocity grid</dt><dd>{grid.split(' / ')[0] || '--'}</dd></div>
				<div><dt>Dye grid</dt><dd>{grid.split(' / ')[1] || '--'}</dd></div>
			</dl>
		{/if}
	{/snippet}
</Instrument>

<style>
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
