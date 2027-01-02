<!--
	One network: two copies of a picture, and a line between them that can be slow, lossy or cut.
	Two people draw until somebody takes over. Another tab joins in over BroadcastChannel.
-->
<script lang="ts">
	import { onMount, untrack, type Snippet } from 'svelte';
	import { LINE, type Copies, type Message } from '$lib/engine/crdt/copies';
	import { Duet, SIDE } from '$lib/engine/crdt/duet';
	import { createEasel, type Box, type Easel, type Ink, type Place } from '$lib/engine/crdt/easel';
	import { encode } from '$lib/engine/crdt/hlc';
	import type { LinkConditions } from '$lib/engine/crdt/network';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Toggle from '../controls/Toggle.svelte';
	import { onVisitor } from './visitor';
	import { plural } from './words';

	let {
		picker,
		copies,
		taken = $bindable()
	}: {
		picker: Snippet;
		copies: Copies;
		/** Somebody has drawn here or changed the line. */
		taken: boolean;
	} = $props();

	const duet = untrack(() => new Duet(copies));
	let drawing = $state(false);
	let line = $state.raw<LinkConditions>(LINE);
	let ink = $state(1);
	let inks = $state.raw<Ink[]>([]);
	let boxes = $state.raw<Box[]>([]);
	let differing = $state(0);
	let stats = $state.raw({ sent: 0, delivered: 0, dropped: 0, duplicated: 0, inFlight: 0 });
	let clock = $state('');
	let peers = $state(0);
	let canvas: HTMLCanvasElement;
	let easel: Easel | null = null;

	const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

	function takeOver() {
		taken = true;
		if (drawing) perform(false);
	}
	/** Has the two people draw, or stops them where they are. */
	function perform(on: boolean) {
		if (drawing && !on) duet.stop();
		drawing = on;
		refresh();
		easel?.wake();
	}
	function set(changes: Partial<LinkConditions>) {
		const { partitioned, ...rest } = changes;
		Object.assign(copies.network.conditions, rest);
		if (partitioned !== undefined) copies[partitioned ? 'cut' : 'heal']();
		refresh();
		easel?.wake();
	}
	function reset() {
		perform(false);
		copies.reset();
		ink = 1;
		taken = false;
		perform(!still());
	}
	function refresh() {
		differing = copies.differing;
		line = { ...copies.network.conditions };
		stats = { ...copies.network.stats, inFlight: copies.network.inFlight.length };
		clock = encode(copies.replicas[0].clock.last);
	}

	function paint({ who, x, y }: Place, value: number | null) {
		copies.write(who, `${x},${y}`, value);
		easel?.wake();
	}
	/** On a cell of the same ink a stroke erases. */
	const strokeAt = ({ who, x, y }: Place) =>
		copies.replicas[who].map.get(`${x},${y}`) === ink ? null : ink;

	// From the keyboard ------------------------------------------------------------

	/** Where the keyboard is on each copy, and on which of them, if on any. */
	const places: [Place, Place] = [
		{ who: 0, x: 0, y: 0 },
		{ who: 1, x: 0, y: 0 }
	];
	let said = $state('');
	const nameOf = (value: number | null) =>
		value === null ? 'empty' : (inks[value - 1]?.name.toLowerCase() ?? '');

	function onkey(event: KeyboardEvent, who: 0 | 1) {
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		const at = places[who];
		const last = SIDE - 1;
		const steps: Record<string, Partial<Place>> = {
			ArrowLeft: { x: Math.max(0, at.x - 1) },
			ArrowRight: { x: Math.min(last, at.x + 1) },
			ArrowUp: { y: Math.max(0, at.y - 1) },
			ArrowDown: { y: Math.min(last, at.y + 1) },
			Home: { x: 0 },
			End: { x: last },
			PageUp: { y: 0 },
			PageDown: { y: last }
		};
		const choice = Number(event.key);
		if (steps[event.key]) {
			Object.assign(at, steps[event.key]);
			said = `Column ${at.x + 1}, row ${at.y + 1}: ${nameOf(copies.replicas[who].map.get(`${at.x},${at.y}`))}`;
		} else if (event.key === ' ' || event.key === 'Enter') {
			const value = strokeAt(at);
			paint(at, value);
			said = `${value === null ? 'Erased' : `Painted ${nameOf(value)}`}, column ${at.x + 1}, row ${at.y + 1} on copy ${'AB'[who]}`;
		} else if (event.key === 'Backspace' || event.key === 'Delete') {
			paint(at, null);
			said = `Erased, column ${at.x + 1}, row ${at.y + 1} on copy ${'AB'[who]}`;
		} else if (choice >= 1 && choice <= inks.length) {
			ink = choice;
			said = `Ink: ${nameOf(choice)}`;
		} else return;
		event.preventDefault();
		easel?.point(at);
	}

	// What a screen reader hears of the copies, once they have been still for a moment.
	let heard = $state('');
	const report = $derived(
		drawing
			? 'Two people are drawing. Any key on a copy stops them.'
			: differing
				? `Replicas differ in ${plural(differing, 'cell')}.`
				: 'Replicas converged.'
	);
	$effect(() => {
		const now = report;
		const timer = setTimeout(() => (heard = now), 400);
		return () => clearTimeout(timer);
	});

	onMount(() => {
		// The first copy also talks to every other open tab.
		const channel =
			typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('mk01-sense-grid');
		const met = new Set<string>();
		if (channel) {
			channel.onmessage = ({ data }: MessageEvent<Message | { kind: 'hello'; from: string }>) => {
				met.add(data.from);
				peers = met.size;
				if (data.kind === 'hello') channel.postMessage(copies.replicas[0].snapshot());
				else copies.hear(data);
				easel?.wake();
			};
			channel.postMessage({ kind: 'hello', from: copies.replicas[0].id });
			copies.tell = (message) => channel.postMessage(message);
		}

		let read = 0;
		easel = createEasel(canvas, copies, {
			onInks: (named) => (inks = named),
			onPlaces: (now) => (boxes = now),
			frame(now, dt) {
				if (drawing) duet.play(dt * 1000);
				copies.tick();
				// The readouts ten times a second, the picture at every frame.
				if (now - read > 100) {
					read = now;
					refresh();
				}
				// It sleeps once there is nothing left to come: no message, and nothing to mend.
				const more = drawing || copies.network.inFlight.length > 0 || copies.differing > 0;
				if (!more) refresh();
				return more;
			}
		});
		refresh();
		if (!taken && !still()) perform(true);

		// By the time this is taken down, the binding is already empty.
		const board = canvas;
		/** A stroke may begin beside a copy; it belongs to the first one that it touches. */
		let pressed = false;
		let stroke: { who: 0 | 1; value: number | null } | null = null;
		const move = (event: PointerEvent) => {
			const at = pressed ? easel!.under(event) : null;
			if (!at) return;
			stroke ??= { who: at.who, value: strokeAt(at) };
			if (at.who !== stroke.who) return;
			Object.assign(places[at.who], at);
			paint(at, stroke.value);
		};
		const down = (event: PointerEvent) => {
			pressed = true;
			board.setPointerCapture(event.pointerId);
			move(event);
		};
		const up = () => {
			pressed = false;
			stroke = null;
		};
		board.addEventListener('pointerdown', down);
		board.addEventListener('pointermove', move);
		board.addEventListener('pointerup', up);
		board.addEventListener('pointercancel', up);

		return () => {
			if (drawing) duet.stop();
			board.removeEventListener('pointerdown', down);
			board.removeEventListener('pointermove', move);
			board.removeEventListener('pointerup', up);
			board.removeEventListener('pointercancel', up);
			channel?.close();
			copies.tell = () => {};
			easel?.destroy();
			easel = null;
		};
	});
</script>

<div {@attach onVisitor(takeOver)}>
	<Instrument
		label="Two copies of one picture, joined by a network"
		hudLeft={differing
			? `${plural(differing, 'cell')} ${differing === 1 ? 'differs' : 'differ'}`
			: 'Both the same'}
		hudRight={line.partitioned ? `Cut off · ${stats.inFlight} wait` : `${stats.inFlight} in flight`}
		aspect="16 / 10"
		aspectMobile="4 / 7"
		onreset={reset}
		resetDisabled={!taken}
	>
		{#snippet stage()}
			<canvas bind:this={canvas} aria-hidden="true"></canvas>
			{#each boxes as { left, top, side }, who (who)}
				<!-- A drawing has no role of its own, and a grid of 256 cells would be 256 things to step through. -->
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
				<div
					class="copy"
					role="application"
					aria-roledescription="drawing"
					aria-label="Copy {'AB'[who]}, {SIDE} by {SIDE} cells"
					aria-describedby="sg-keys"
					tabindex="0"
					style:left="{left}px"
					style:top="{top}px"
					style:width="{side}px"
					style:height="{side}px"
					onkeydown={(event) => onkey(event, who as 0 | 1)}
					onfocus={() => easel?.point(places[who])}
					onblur={() => easel?.point(null)}
				></div>
			{/each}
			<p class="sr-only">
				Two copies of one picture, A and B, with the messages between them. Each can be drawn on.
			</p>
			<p class="sr-only" aria-live="polite">{heard}</p>
			<p class="sr-only" aria-live="assertive">{said}</p>
		{/snippet}

		{#snippet controls()}
			{@render picker()}
			<div data-plays>
				<Toggle id="sg-duet" label="Two people draw" bind:checked={() => drawing, perform} />
				<p class="hint">Until you do: press either copy, and they stop.</p>
			</div>
			<div>
				<p class="field-label">Ink</p>
				<div class="inks" role="group" aria-label="Ink">
					{#each inks as option, i (option.name)}
						<button
							type="button"
							aria-pressed={ink === i + 1}
							aria-label={option.name}
							title={option.name}
							class="swatch"
							style:--swatch={option.css}
							onclick={() => (ink = i + 1)}
						></button>
					{/each}
				</div>
				<p class="hint" id="sg-keys">
					Drag to draw. The same ink again erases. On the keyboard, arrows move, Space paints and 1 to 4
					choose the ink.
				</p>
			</div>
			<Toggle
				id="sg-partition"
				label="Partition the network"
				bind:checked={() => line.partitioned, (partitioned) => set({ partitioned })}
			/>
			<Range
				id="sg-latency"
				label="Latency"
				bind:value={() => line.latency, (latency) => set({ latency })}
				min={0}
				max={2000}
				step={10}
				format={(v) => `${v} ms`}
			/>
			<Range
				id="sg-loss"
				label="Packet loss"
				bind:value={() => line.loss, (loss) => set({ loss })}
				min={0}
				max={0.6}
				step={0.01}
				format={(v) => `${Math.round(v * 100)}%`}
			/>
			<Range
				id="sg-dup"
				label="Duplication"
				bind:value={() => line.duplicate, (duplicate) => set({ duplicate })}
				min={0}
				max={0.5}
				step={0.01}
				format={(v) => `${Math.round(v * 100)}%`}
			/>
		{/snippet}

		{#snippet telemetry()}
			<dl>
				<div><dt>Sent</dt><dd>{stats.sent}</dd></div>
				<div><dt>Delivered</dt><dd>{stats.delivered}</dd></div>
				<div><dt>Dropped</dt><dd>{stats.dropped}</dd></div>
				<div><dt>Duplicated</dt><dd>{stats.duplicated}</dd></div>
				<div><dt>HLC · A</dt><dd class="stamp" title={clock}>{clock.slice(0, 14) || '--'}</dd></div>
				<div><dt>Other tabs</dt><dd>{peers}</dd></div>
			</dl>
		{/snippet}
	</Instrument>
</div>

<style>
	/* It only takes the keyboard. What is drawn lies on the canvas under it. */
	.copy {
		position: absolute;
		pointer-events: none;
	}

	.copy:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 14px;
		border-radius: 2px;
	}

	.field-label {
		margin-bottom: var(--space-3);
		font-size: var(--text-small);
		font-weight: 520;
	}

	.inks {
		display: flex;
		gap: var(--space-2);
	}

	.swatch {
		width: 2rem;
		height: 2rem;
		border: var(--hairline) solid var(--line-strong);
		border-radius: 50%;
		background: var(--swatch);
		box-shadow: inset 0 0 0 3px var(--bg);
		transition: border-color var(--duration-2) var(--ease-out);
		forced-color-adjust: none;
	}

	.swatch[aria-pressed='true'] {
		border: 2px solid var(--fg);
	}

	.hint {
		margin-top: var(--space-3);
		color: var(--fg-3);
		font-size: 0.8125rem;
		line-height: 1.45;
	}

	.stamp {
		overflow: hidden;
		text-overflow: ellipsis;
	}
</style>
