<!--
	How far the marbles are spread, over all of their time. A pointer on it takes them to a moment;
	on the keyboard the slider does that.
-->
<script lang="ts">
	import { layOut, REACH } from '$lib/engine/gas/layout';
	import type { GasCurve } from '$lib/engine/gas/scene';

	let {
		curve,
		nudged,
		signed,
		onseek
	}: {
		curve: GasCurve;
		nudged: boolean;
		signed: (time: number) => string;
		onseek: (time: number) => void;
	} = $props();

	let [width, height] = $state([0, 0]);
	const strip = $derived(layOut(width, height).strip);

	/** One unit across for each point of the curve, and a hundred up. */
	const TOP = 100;
	const points = $derived(curve.still.length - 1);
	const line = (spread: Float32Array) => {
		let [path, lifted] = ['', true];
		spread.forEach((v, i) => {
			if (Number.isNaN(v)) return void (lifted = true);
			path += `${lifted ? 'M' : 'L'}${i} ${(TOP * (1 - v)).toFixed(1)}`;
			lifted = false;
		});
		return path;
	};
	const still = $derived(line(curve.still));
	const shown = $derived(nudged ? line(curve.shown) : '');
	/** The area under the line, from the first point that is known to the last. */
	const area = $derived.by(() => {
		const known = [...curve.still.keys()].filter((i) => !Number.isNaN(curve.still[i]));
		return known.length ? `${still}L${known.at(-1)} ${TOP}L${known[0]} ${TOP}Z` : '';
	});
	const acrossOf = (time: number) => (50 * time) / REACH + 50;

	let hover = $state<number | null>(null);
	/** Steps between two moments that a pointer can tell apart. */
	const STEP = 20;
	const pointed = (event: PointerEvent & { currentTarget: HTMLElement }) => {
		const box = event.currentTarget.getBoundingClientRect();
		const part = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
		hover = Math.round(((2 * part - 1) * REACH) / STEP) * STEP;
		if (event.buttons & 1) onseek(hover);
	};
	const read = $derived(hover ?? curve.at);
	const value = $derived(
		(nudged ? curve.shown : curve.still)[Math.round((acrossOf(read) / 100) * points)]
	);
	const percent = $derived(Number.isNaN(value) ? '--' : `${Math.round(100 * value)}%`);
</script>

<div class="stage-size" bind:clientWidth={width} bind:clientHeight={height} aria-hidden="true">
	<div
		class="strip"
		style:left="{strip.left}px"
		style:top="{strip.top}px"
		style:width="{strip.width}px"
		style:height="{strip.height}px"
		role="presentation"
		onpointerdown={pointed}
		onpointermove={pointed}
		onpointerleave={() => (hover = null)}
	>
		<div class="plot">
			<svg viewBox="0 0 {points} {TOP}" preserveAspectRatio="none">
				<path class="area" d={area} />
				<path class="still" class:left={nudged} d={still} />
				{#if nudged}<path class="shown" d={shown} />{/if}
			</svg>
			{#if hover !== null}<span class="hover" style:left="{acrossOf(hover)}%"></span>{/if}
			<span class="now" style:left="{acrossOf(curve.at)}%"></span>
			<p class="what">
				Spread over <b>{percent}</b>
				<span class="rest">of the box</span>{hover === null ? '' : ` at ${signed(hover)}`}
			</p>
			{#if nudged}<p class="key"><i></i>nudged<i class="grey"></i>as it was</p>{/if}
		</div>
		<p class="axis">
			<span>{signed(-REACH)} steps</span><span>the word</span><span>{signed(REACH)}</span>
		</p>
	</div>
</div>

<style>
	.stage-size {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.strip {
		position: absolute;
		display: grid;
		grid-template-rows: minmax(0, 1fr) auto;
		gap: 2px;
		color: var(--fg-2);
		font-size: 0.75rem;
		line-height: 1.25;
		pointer-events: auto;
		touch-action: pan-y;
		cursor: ew-resize;
		user-select: none;
	}

	.plot {
		position: relative;
		border-bottom: var(--hairline) solid var(--line-control);
	}

	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}

	path {
		fill: none;
		stroke-width: 2px;
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
	}

	.area {
		fill: var(--fg);
		fill-opacity: 0.07;
	}

	.still {
		stroke: var(--fg);
	}

	.still.left {
		stroke: var(--fg-3);
	}

	.shown {
		stroke: var(--accent);
	}

	.now,
	.hover {
		position: absolute;
		inset-block: -4px 0;
		width: 2px;
		margin-left: -1px;
		background: var(--fg);
	}

	.hover {
		background: var(--line-control);
	}

	.what,
	.key {
		position: absolute;
		bottom: 2px;
	}

	.what {
		left: var(--space-2);
	}

	b {
		color: var(--fg);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	/* On a phone the dip of the line is where the sentence would end. */
	@media (max-width: 47.99rem) {
		.rest {
			display: none;
		}
	}

	.key {
		right: var(--space-2);
		display: flex;
		align-items: center;
		gap: 0.35rem;
	}

	i {
		width: 0.75rem;
		height: 2px;
		background: var(--accent);
	}

	.grey {
		margin-left: 0.35rem;
		background: var(--fg-3);
	}

	.axis {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
	}

	.axis span:last-child {
		text-align: right;
	}
</style>
