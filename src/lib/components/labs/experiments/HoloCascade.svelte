<!--
	Holo Cascade — an incompressible fluid solved on the GPU every frame.
	Move to stir, press to inject ink. Left alone, an emitter on a Lissajous
	path keeps the field breathing.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { createFluidScene, type FluidParams, type FluidScene } from '$lib/engine/fluid/scene';
	import { mountScene } from '$lib/engine/gl';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Toggle from '../controls/Toggle.svelte';

	const defaults: FluidParams = {
		iterations: 24,
		curl: 28,
		fade: 0.9,
		radius: 0.22,
		showVelocity: false
	};
	let params = $state<FluidParams>({ ...defaults });
	let canvas: HTMLCanvasElement;
	let scene: FluidScene | null = null;
	let unsupported = $state<string | null>(null);
	let paused = $state(false);
	let fps = $state(0);
	let grid = $state('');

	onMount(() =>
		mountScene(
			canvas,
			() =>
				createFluidScene(canvas, params, {
					onStats: (f, g) => {
						fps = f;
						grid = g;
					}
				}),
			{
				start: (started) => {
					scene = started;
					paused = false;
				},
				lost: () => {
					scene = null;
					paused = true;
					fps = 0;
				},
				fail: (reason) => (unsupported = reason)
			}
		)
	);

	$effect(() => {
		void [params.iterations, params.curl, params.fade, params.radius, params.showVelocity];
		scene?.wake();
	});

	const isDefault = $derived(
		(Object.keys(defaults) as (keyof FluidParams)[]).every((k) => params[k] === defaults[k])
	);

	// Passes per frame: splat ×2, curl, vorticity, divergence, damp, n × Jacobi, project, advect ×2, display.
	const passes = $derived(10 + params.iterations);
</script>

<Instrument
	label="Fluid simulation viewport"
	hudLeft={params.showVelocity ? 'Field / velocity' : 'Field / dye'}
	hudRight={fps ? `${fps} fps · ${passes} passes` : '-- fps'}
	{unsupported}
	{paused}
	onreset={() => Object.assign(params, defaults)}
	resetDisabled={isDefault}
>
	{#snippet stage()}
		<canvas bind:this={canvas} aria-hidden="true"></canvas>
		<p class="sr-only">A real-time fluid simulation. Move the pointer through it to stir the ink.</p>
	{/snippet}

	{#snippet controls()}
		<Range
			id="fl-iterations"
			label="Pressure iterations"
			bind:value={params.iterations}
			min={1}
			max={60}
			step={1}
			format={(v) => String(v)}
		/>
		<Range
			id="fl-curl"
			label="Vorticity confinement"
			bind:value={params.curl}
			min={0}
			max={60}
			step={1}
			format={(v) => String(v)}
		/>
		<Range
			id="fl-fade"
			label="Dissipation"
			bind:value={params.fade}
			min={0}
			max={4}
			step={0.05}
			format={(v) => `${v.toFixed(2)}/s`}
		/>
		<Range
			id="fl-radius"
			label="Splat radius"
			bind:value={params.radius}
			min={0.05}
			max={0.8}
			step={0.01}
		/>
		<Toggle id="fl-velocity" label="Show velocity field" bind:checked={params.showVelocity} />
		<div class="actions">
			<button type="button" class="button button--quiet" onclick={() => scene?.burst()}>Burst</button>
			<button type="button" class="button button--quiet" onclick={() => scene?.clear()}>Clear</button>
		</div>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Frame rate</dt><dd>{fps || '--'} fps</dd></div>
			<div><dt>GPU passes</dt><dd>{passes} / frame</dd></div>
			<div><dt>Velocity grid</dt><dd>{grid.split(' / ')[0] || '--'}</dd></div>
			<div><dt>Dye grid</dt><dd>{grid.split(' / ')[1] || '--'}</dd></div>
		</dl>
	{/snippet}
</Instrument>

<style>
	.actions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-2);
	}
</style>
