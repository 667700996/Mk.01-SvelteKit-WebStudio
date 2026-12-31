<!--
	Bone: hang a weight on the word and say how far it may sag. The page grows the
	bone that holds it, as little as it can, and grows it anew wherever you drag the
	weight. Then it says how sure it is: what two grids make of the finished
	outline, and how little bone any shape at all could do with.
-->
<script lang="ts">
	import { type Snippet, untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { mountScene } from '$lib/engine/gl';
	import {
		createBoneScene,
		type BoneParams,
		type BoneScene,
		type BoneStatus,
		type Layout,
		HIGH,
		WIDE
	} from '$lib/engine/bone/scene';
	import { save } from '../save';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import Toggle from '../controls/Toggle.svelte';
	import WordField from '../controls/WordField.svelte';
	import { putDown } from '../made.svelte';
	import { forgetWord } from '../word';

	let { picker }: { picker: Snippet } = $props();

	const words = ['HOLD', 'BONE', 'MK.01', 'Hello', '힘'];
	/** Millimetres between two feet, or between the weight and the floor, at the least. */
	const APART = 20;

	type Hold = 'wall' | 'ceiling' | 'floor';
	/** Where the plate is held, and where the weight hangs best. */
	const holds: Record<Hold, { feet: [number, number][]; weight: [number, number] }> = {
		wall: {
			feet: [
				[6, 16],
				[6, 144]
			],
			weight: [246, 44]
		},
		ceiling: {
			feet: [
				[14, 156],
				[110, 156]
			],
			weight: [240, 36]
		},
		floor: {
			feet: [
				[40, 3],
				[150, 3]
			],
			weight: [240, 140]
		}
	};
	const spot = ([x, y]: [number, number]) => ({ x, y });
	const placed = (hold: Hold) => ({
		feet: holds[hold].feet.map(spot),
		weight: spot(holds[hold].weight)
	});
	const defaults = (): BoneParams => ({
		word: 'HOLD',
		kilos: 8,
		may: 0.5,
		forces: true,
		...placed('wall')
	});

	let params = $state<BoneParams>(defaults());
	let status = $state<BoneStatus | null>(null);
	let layout = $state<Layout | null>(null);
	let drop = $state(0);
	let unsupported = $state<string | null>(null);
	let paused = $state(false);
	let fps = $state(0);
	let scene: BoneScene | null = null;

	const run: Attachment<HTMLCanvasElement> = (canvas) =>
		untrack(() => {
			const stop = mountScene<BoneScene>(
				canvas,
				() =>
					(scene = createBoneScene(canvas, params, {
						onStatus: (s) => (status = s),
						onLayout: (l) => (layout = l),
						onDrop: (d) => (drop = d),
						onStats: (f) => (fps = f)
					})),
				{
					start: () => (paused = false),
					lost: () => {
						scene = null;
						status = null;
						paused = true;
						fps = 0;
					},
					fail: (reason) => (unsupported = reason)
				}
			);
			return () => {
				stop();
				scene = null;
			};
		});

	let timer = 0;
	/** What changes grows on from the bone there is, unless it is a new word. */
	const change = (what: Partial<BoneParams>, delay = 0, fresh = false) => {
		Object.assign(params, what);
		clearTimeout(timer);
		if (delay) timer = window.setTimeout(() => scene?.grow(fresh), delay);
		else scene?.grow(fresh);
	};
	$effect(() => () => clearTimeout(timer));

	$effect(() => {
		void params.forces;
		untrack(() => scene?.wake());
	});

	const same = (a: { x: number; y: number }, b: { x: number; y: number }) =>
		a.x === b.x && a.y === b.y;
	const hold = $derived(
		(Object.keys(holds) as Hold[]).find((h) =>
			placed(h).feet.every((foot, i) => same(foot, params.feet[i]))
		)
	);
	const isDefault = $derived.by(() => {
		const d = defaults();
		return (
			params.word === d.word &&
			params.kilos === d.kilos &&
			params.may === d.may &&
			params.forces === d.forces &&
			hold === 'wall' &&
			same(params.weight, d.weight)
		);
	});

	// The hand --------------------------------------------------------------------

	const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));
	const inside = (x: number, y: number) => ({
		x: Math.round(clamp(x, 5, WIDE - 5)),
		y: Math.round(clamp(y, 0, HIGH))
	});
	/** 0 is the weight; the others are the feet. */
	function move(which: number, x: number, y: number) {
		const to = inside(x, y);
		if (which === 0) {
			to.y = Math.max(APART, to.y);
			if (!same(to, params.weight)) change({ weight: to });
			return;
		}
		const other = params.feet[2 - which];
		if (Math.hypot(to.x - other.x, to.y - other.y) < APART) return;
		if (!same(to, params.feet[which - 1]))
			change({ feet: params.feet.map((foot, i) => (i === which - 1 ? to : foot)) });
	}

	let held = $state(-1);
	const grip = (which: number): Attachment<HTMLButtonElement> => {
		return (node) => {
			let [dx, dy] = [0, 0];
			const point = (event: PointerEvent) => {
				const box = node.closest('.stage')!.getBoundingClientRect();
				const { left, bottom, scale } = layout!;
				return [
					(event.clientX - box.left - left) / scale,
					(box.bottom - event.clientY - bottom) / scale
				];
			};
			const down = (event: PointerEvent) => {
				if (event.button || !layout) return;
				const [x, y] = point(event);
				const from = which ? params.feet[which - 1] : params.weight;
				[dx, dy] = [from.x - x, from.y - y];
				node.setPointerCapture(event.pointerId);
				held = which;
			};
			const drag = (event: PointerEvent) => {
				if (held !== which) return;
				const [x, y] = point(event);
				move(which, x + dx, y + dy);
			};
			const up = () => (held = -1);
			const key = (event: KeyboardEvent) => {
				const way = {
					ArrowLeft: [-1, 0],
					ArrowRight: [1, 0],
					ArrowUp: [0, 1],
					ArrowDown: [0, -1]
				}[event.key];
				if (!way || event.metaKey || event.ctrlKey || event.altKey) return;
				event.preventDefault();
				const step = event.shiftKey ? 16 : 4;
				const from = which ? params.feet[which - 1] : params.weight;
				move(which, from.x + way[0] * step, from.y + way[1] * step);
			};
			node.addEventListener('pointerdown', down);
			node.addEventListener('pointermove', drag);
			node.addEventListener('pointerup', up);
			node.addEventListener('pointercancel', up);
			node.addEventListener('keydown', key);
			return () => {
				node.removeEventListener('pointerdown', down);
				node.removeEventListener('pointermove', drag);
				node.removeEventListener('pointerup', up);
				node.removeEventListener('pointercancel', up);
				node.removeEventListener('keydown', key);
			};
		};
	};
	/** A click on the sheet hangs the weight there: the way for a hand that cannot drag. */
	function hang(event: MouseEvent) {
		if (!layout) return;
		const { left, bottom, scale } = layout;
		const { height } = (event.currentTarget as HTMLElement).getBoundingClientRect();
		move(0, (event.offsetX - left) / scale, (height - event.offsetY - bottom) / scale);
	}

	const at = ({ x, y }: { x: number; y: number }, lower = 0) =>
		layout
			? `left: ${layout.left + x * layout.scale}px; bottom: ${layout.bottom + (y - lower) * layout.scale}px; --mm: ${layout.scale}px`
			: 'display: none';

	// What it says ----------------------------------------------------------------

	const ready = $derived(status?.phase === 'ready');
	const mm = (v: number) => `${v.toFixed(2)} mm`;
	const g = (v: number) => `${v.toFixed(1)} g`;
	const readout = $derived.by(() => {
		if (!status) return 'Bone';
		if (status.phase === 'failed') return 'Bone / not found';
		if (status.phase === 'growing')
			return `Growing / round ${status.round} of ${status.rounds || '…'}`;
		return `Holds ${params.kilos} kg / sags ${mm(status.sag)}`;
	});
	/** Why the plate is not the one that was asked for. */
	const short = $derived.by(() => {
		if (status?.never)
			return `Even a solid sheet would sag ${mm(status.never)} here. This is the bone for ${mm(status.asked)}.`;
		if (ready && status!.asked > params.may + 0.005)
			return `Within ${mm(params.may)} it would be almost a solid sheet. This is the bone for ${mm(status!.asked)}.`;
		return '';
	});
	$effect(() => {
		if (ready && status?.proven && status.floor)
			putDown(
				'Bone',
				status.word,
				`${g(status.bone)} of bone under ${params.kilos} kg, sagging ${mm(status.sag)}. No shape can do it with less than ${g(status.floor)}`
			);
	});
	const announcement = $derived.by(() => {
		if (unsupported || !status) return '';
		if (status.phase === 'failed') return 'No bone was found.';
		// One sentence when it starts, and one when all of it is known.
		if (!status.proven) return 'Growing bone.';
		return `Done. The weight sags ${mm(status.sag)}, on ${g(status.bone)} of bone. ${short}`.trim();
	});

	function saveOutline() {
		const svg = scene?.svg();
		if (svg) save(svg, 'image/svg+xml', 'mk01-bone-script.svg');
	}
</script>

<Instrument
	label="A word cut from a sheet, joined by bone, with a weight on it"
	hudLeft={readout}
	hudRight={fps ? `${fps} fps` : '-- fps'}
	{unsupported}
	{paused}
	onreset={() => {
		forgetWord();
		change(defaults(), 0, true);
	}}
	resetDisabled={isDefault}
>
	{#snippet stage()}
		<!-- Keys and fingers have the weight itself to move. -->
		<canvas {@attach run} aria-hidden="true" onclick={hang}></canvas>
		{#if layout && !unsupported}
			{#each params.feet as foot, i (i)}
				<button
					type="button"
					class="foot"
					class:held={held === i + 1}
					style={at(foot)}
					aria-label={`${i ? 'Second' : 'First'} foot, ${foot.x} mm across, ${foot.y} mm up`}
					aria-describedby="bs-hint"
					{@attach grip(i + 1)}
				></button>
			{/each}
			<button
				type="button"
				class="weight"
				class:held={held === 0}
				style={at(params.weight, drop)}
				style:--size={Math.cbrt(params.kilos / 5)}
				aria-label={`Weight, ${params.weight.x} mm across, ${params.weight.y} mm up`}
				aria-describedby="bs-hint"
				{@attach grip(0)}
			>
				<svg viewBox="-12 0 24 29" aria-hidden="true">
					<path class="hook" d="M0 0V8.5" />
					<circle class="ring" cx="0" cy="11" r="2.8" />
					<path class="iron" d="M-6.6 13.5H6.6L10.4 26a1.6 1.6 0 0 1-1.5 2.1H-8.9A1.6 1.6 0 0 1-10.4 26z" />
				</svg>
				<span aria-hidden="true">{params.kilos}</span>
			</button>
		{/if}
		<p id="bs-hint" class="sr-only">Drag it, or move it with the arrow keys.</p>
		<p class="sr-only" aria-live="polite">{announcement}</p>
	{/snippet}

	{#snippet controls()}
		{@render picker()}
		<WordField
			id="bs-word"
			medium="Bone"
			value={params.word}
			{words}
			onword={(word, delay) => change({ word }, delay)}
		>
			Up to eight letters. They carry too: bone grows between them only where it is needed.
		</WordField>
		<Range
			id="bs-kilos"
			label="Weight"
			bind:value={() => params.kilos, (kilos) => change({ kilos })}
			min={1}
			max={12}
			step={0.5}
			format={(v) => `${v} kg`}
		/>
		<Range
			id="bs-may"
			label="It may sag"
			bind:value={() => params.may, (may) => change({ may })}
			min={0.2}
			max={2}
			step={0.05}
			format={(v) => mm(v)}
		/>
		<Segmented
			name="bs-hold"
			legend="Held by"
			options={[
				{ value: 'wall', label: 'Wall' },
				{ value: 'ceiling', label: 'Ceiling' },
				{ value: 'floor', label: 'Floor' }
			]}
			bind:value={() => hold ?? '', (h) => h && change(placed(h as Hold))}
		/>
		<Toggle id="bs-forces" label="Show push and pull" bind:checked={params.forces} />
		<div>
			<div class="actions">
				<button
					type="button"
					class="button button--quiet"
					onclick={() => scene?.grow(true)}>Grow it again</button
				>
				<button
					type="button"
					class="button button--quiet"
					onclick={saveOutline}
					aria-disabled={!ready}>Save as SVG</button
				>
			</div>
			<p class="note">
				Acrylic, 256 mm wide and 5 mm thick. Drag the weight or a foot, or click where the weight
				should hang. {status?.larger === 1
					? 'The bend is drawn as it is.'
					: `The bend is drawn ${status?.larger ?? 10} times larger.`}
			</p>
			<p class="note check">
				{#if short}
					{short}
				{:else if ready && status?.proven && status.floor !== null}
					Solved on two grids, one twice as fine, it sags {mm(status.rough)} and {mm(status.sag)}. Any
					shape cut from this sheet needs {g(status.floor)} of bone or more for that. This one has {g(
						status.bone
					)}, and holds the letters too.{status.sag < 0.97 * status.asked
						? ' It could sag further, but no strut is thinner than 4.2 mm.'
						: ''}
				{:else if ready}
					Looking for the least that any shape would need…
				{:else}
					Every finished outline is solved on two grids.
				{/if}
			</p>
		</div>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Bone</dt><dd>{status?.bone ? g(status.bone) : '--'}</dd></div>
			<div><dt>At least</dt><dd>{status?.proven && status.floor !== null ? g(status.floor) : '--'}</dd></div>
			<div><dt>Letters</dt><dd>{status ? g(status.letters) : '--'}</dd></div>
			<div><dt>Grown in</dt><dd>{ready ? `${status!.took.toFixed(1)} s` : '--'}</dd></div>
		</dl>
	{/snippet}
</Instrument>

<style>
	canvas {
		touch-action: pan-y;
		cursor: pointer;
	}

	.foot,
	.weight {
		position: absolute;
		padding: 0;
		border: 0;
		background: none;
		color: var(--fg);
		cursor: grab;
		touch-action: none;
	}

	.held {
		cursor: grabbing;
	}

	/* A pin through the plate, and room for a finger around it. */
	.foot {
		width: 2.75rem;
		height: 2.75rem;
		margin: 0 0 -1.375rem -1.375rem;
		border-radius: 50%;
	}

	.foot::before {
		content: '';
		position: absolute;
		inset: calc(50% - 0.5rem);
		border: 2px solid var(--fg);
		border-radius: 50%;
		background: var(--bg);
		box-shadow: 0 0 0 2px var(--bg-raised);
	}

	.weight {
		width: calc(24 * var(--mm) * var(--size));
		height: calc(29 * var(--mm) * var(--size));
		min-width: 2.75rem;
		min-height: 2.75rem;
		translate: -50% 100%;
	}

	.weight svg {
		display: block;
		height: 100%;
		margin: 0 auto;
		overflow: visible;
	}

	.hook,
	.ring {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.4;
	}

	/* A rim in the colour of the wall keeps the iron apart from a letter behind it. */
	.iron {
		fill: currentColor;
		stroke: var(--bg-raised);
		stroke-width: 1.6;
		paint-order: stroke;
	}

	.weight svg {
		filter: drop-shadow(0 0 1px var(--bg-raised)) drop-shadow(0 0 1px var(--bg-raised));
	}

	.weight span {
		position: absolute;
		inset: auto 0 calc(3.2 * var(--mm) * var(--size));
		color: var(--bg);
		font-family: var(--font-mono);
		font-size: max(0.625rem, calc(7.5 * var(--mm) * var(--size)));
		line-height: 1;
		text-align: center;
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

	/* The page keeps its height whichever sentence stands here. */
	.check {
		min-height: 5lh;
	}

	.note {
		margin-top: var(--space-3);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}
</style>
