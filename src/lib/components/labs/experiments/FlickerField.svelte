<!--
	Flicker Field — Gray–Scott reaction–diffusion on the GPU.
	The (F, k) map is Pearson's: each preset is a region where a different kind
	of pattern lives. Drag on the map, or use the two sliders, to cross between them.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import {
		createReactionScene,
		FEED_RANGE,
		KILL_RANGE,
		presets,
		type ReactionParams,
		type ReactionScene
	} from '$lib/engine/reaction/scene';
	import { mountScene } from '$lib/engine/gl';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';

	const defaults: ReactionParams = { feed: 0.0367, kill: 0.0649, steps: 14, brush: 9 };
	let params = $state<ReactionParams>({ ...defaults });
	let canvas: HTMLCanvasElement;
	let scene: ReactionScene | null = null;
	let unsupported = $state<string | null>(null);
	let paused = $state(false);
	let fps = $state(0);
	let rate = $state(0);
	let precision = $state('--');

	const nearest = $derived(
		presets.reduce((best, preset) =>
			Math.hypot((preset.feed - params.feed) * 4, preset.kill - params.kill) <
			Math.hypot((best.feed - params.feed) * 4, best.kill - params.kill)
				? preset
				: best
		)
	);

	onMount(() =>
		mountScene(
			canvas,
			() =>
				createReactionScene(canvas, params, {
					onStats: (f, s) => {
						fps = f;
						rate = s;
					}
				}),
			{
				start: (started) => {
					scene = started;
					precision = started.precision;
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

	// The scene reads `params` by reference; changes only need to wake it.
	$effect(() => {
		void [params.feed, params.kill, params.steps, params.brush];
		scene?.wake();
	});

	const isDefault = $derived(
		(Object.keys(defaults) as (keyof ReactionParams)[]).every((k) => params[k] === defaults[k])
	);

	function reset() {
		Object.assign(params, defaults);
		scene?.reseed();
	}

	// Parameter map -----------------------------------------------------------
	const W = 280;
	const H = 180;
	const toX = (feed: number) => ((feed - FEED_RANGE[0]) / (FEED_RANGE[1] - FEED_RANGE[0])) * W;
	const toY = (kill: number) => H - ((kill - KILL_RANGE[0]) / (KILL_RANGE[1] - KILL_RANGE[0])) * H;
	let map: SVGSVGElement;
	let dragging = false;

	function pick(event: PointerEvent) {
		const rect = map.getBoundingClientRect();
		const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
		const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
		params.feed = +(FEED_RANGE[0] + x * (FEED_RANGE[1] - FEED_RANGE[0])).toFixed(4);
		params.kill = +(KILL_RANGE[0] + (1 - y) * (KILL_RANGE[1] - KILL_RANGE[0])).toFixed(4);
	}
</script>

<Instrument
	label="Reaction–diffusion viewport"
	hudLeft="Gray–Scott / {nearest.name}"
	hudRight={fps ? `${fps} fps · ${(rate / 1000).toFixed(1)}k steps/s` : '-- fps'}
	{unsupported}
	{paused}
	onreset={reset}
	resetDisabled={isDefault}
>
	{#snippet stage()}
		<canvas bind:this={canvas} aria-hidden="true"></canvas>
		<p class="sr-only">
			A reaction–diffusion pattern growing from the MK.01 wordmark. Draw on it to seed new growth.
		</p>
	{/snippet}

	{#snippet controls()}
		<div class="map-control">
			<p class="map-label">
				<span>Pearson map</span>
				<span class="label tabular">F {params.feed.toFixed(4)} · k {params.kill.toFixed(4)}</span>
			</p>
			<svg
				bind:this={map}
				viewBox="0 0 {W} {H}"
				class="map"
				aria-hidden="true"
				onpointerdown={(event) => {
					dragging = true;
					map.setPointerCapture(event.pointerId);
					pick(event);
				}}
				onpointermove={(event) => dragging && pick(event)}
				onpointerup={() => (dragging = false)}
			>
				{#each { length: 5 }, i}
					<line x1={(W / 4) * i} x2={(W / 4) * i} y1="0" y2={H} class="grid-line" />
					<line y1={(H / 4) * i} y2={(H / 4) * i} x1="0" x2={W} class="grid-line" />
				{/each}
				{#each presets as preset (preset.name)}
					<g class="preset" class:near={preset === nearest}>
						<circle cx={toX(preset.feed)} cy={toY(preset.kill)} r="3" />
						<text x={toX(preset.feed) + 6} y={toY(preset.kill) + 3}>{preset.name}</text>
					</g>
				{/each}
				<g class="cursor" transform="translate({toX(params.feed)} {toY(params.kill)})">
					<line x1="-9" x2="9" />
					<line y1="-9" y2="9" />
					<circle r="5" />
				</g>
			</svg>
			<div class="presets" role="group" aria-label="Presets">
				{#each presets as preset (preset.name)}
					<button
						type="button"
						class="chip"
						aria-pressed={preset.feed === params.feed && preset.kill === params.kill}
						onclick={() => {
							params.feed = preset.feed;
							params.kill = preset.kill;
						}}>{preset.name}</button
					>
				{/each}
			</div>
		</div>
		<Range
			id="rd-feed"
			label="Feed rate F"
			bind:value={params.feed}
			min={FEED_RANGE[0]}
			max={FEED_RANGE[1]}
			step={0.0005}
			format={(v) => v.toFixed(4)}
		/>
		<Range
			id="rd-kill"
			label="Kill rate k"
			bind:value={params.kill}
			min={KILL_RANGE[0]}
			max={KILL_RANGE[1]}
			step={0.0005}
			format={(v) => v.toFixed(4)}
		/>
		<Range
			id="rd-steps"
			label="Solver steps / frame"
			bind:value={params.steps}
			min={1}
			max={32}
			step={1}
			format={(v) => String(v)}
		/>
		<Range
			id="rd-brush"
			label="Brush radius"
			bind:value={params.brush}
			min={3}
			max={24}
			step={1}
			format={(v) => `${v} tx`}
		/>
		<div>
			<button type="button" class="button button--quiet wide" onclick={() => scene?.reseed()}>
				Reseed from wordmark
			</button>
		</div>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Frame rate</dt><dd>{fps || '--'} fps</dd></div>
			<div><dt>Solver</dt><dd>{rate ? `${(rate / 1000).toFixed(1)}k/s` : '--'}</dd></div>
			<div><dt>Stencil</dt><dd>9-point</dd></div>
			<div><dt>Precision</dt><dd>{precision}</dd></div>
		</dl>
	{/snippet}
</Instrument>

<style>
	.map-label {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: var(--space-3);
		margin-bottom: var(--space-3);
		font-size: var(--text-small);
		font-weight: 520;
	}

	.map {
		display: block;
		width: 100%;
		height: auto;
		border: var(--hairline) solid var(--line);
		border-radius: var(--radius-m);
		background: var(--bg-raised);
		cursor: crosshair;
		touch-action: none;
	}

	.grid-line {
		stroke: var(--line);
		stroke-width: 1;
	}

	.preset circle {
		fill: var(--fg-3);
	}

	.preset text {
		fill: var(--fg-3);
		font-family: var(--font-mono);
		font-size: 9px;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.preset.near circle,
	.preset.near text {
		fill: var(--fg);
	}

	.cursor line,
	.cursor circle {
		stroke: var(--accent);
		stroke-width: 1.25;
		fill: none;
	}

	.presets {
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

	.wide {
		width: 100%;
	}
</style>
