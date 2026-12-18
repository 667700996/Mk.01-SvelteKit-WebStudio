<!--
	Sense Grid — two replicas of a CRDT, joined by a network you can break.
	Paint on either side. Messages travel visibly down the wire with random
	latency, out of order, duplicated or lost; partition the link, edit both
	sides, heal it, and watch them converge on identical state. Open a second
	tab and replica A syncs across tabs too, over BroadcastChannel.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { readTokens, rotateHue, type RGB } from '$lib/engine/color';
	import { encode } from '$lib/engine/crdt/hlc';
	import { Network } from '$lib/engine/crdt/network';
	import { Replica, type SyncMessage } from '$lib/engine/crdt/replica';
	import { mulberry32 } from '$lib/engine/random';
	import { createSurface, type Surface } from '$lib/engine/surface';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Toggle from '../controls/Toggle.svelte';

	const COLS = 20;
	const ROWS = 14;
	const GOSSIP_MS = 1500;
	const FLASH_MS = 700;

	type Message = SyncMessage<number>;
	const tag = Math.random().toString(36).slice(2, 6);
	const replicas = [new Replica<number>(`A-${tag}`), new Replica<number>(`B-${tag}`)] as const;
	const network = new Network<Message>({ latency: 450, loss: 0.1, duplicate: 0.05, partitioned: false }, 7);

	let conditions = $state({ latency: 450, loss: 0.1, duplicate: 0.05, partitioned: false });
	let ink = $state(1);
	let converged = $state(true);
	let differing = $state(0);
	let digests = $state(['', '']);
	let stats = $state({ sent: 0, delivered: 0, dropped: 0, duplicated: 0, inFlight: 0 });
	let clocks = $state(['', '']);
	let peers = $state(0);
	let autopilot = $state(false);
	let swatches = $state<string[]>([]);

	let canvas: HTMLCanvasElement;
	let surface: Surface | null = null;
	let palette: { bg: string; line: string; fg3: string; accent: string; inks: string[] } = {
		bg: '#f5f5f6',
		line: '#e4e4e7',
		fg3: '#6e6f76',
		accent: '#2450e6',
		inks: []
	};
	const css = ([r, g, b]: RGB) => `rgb(${Math.round(r * 255)} ${Math.round(g * 255)} ${Math.round(b * 255)})`;

	// Cell → time it last changed by a remote merge, for the arrival flash.
	const flashes = [new Map<string, number>(), new Map<string, number>()];

	$effect(() => {
		const partitionEnds = network.conditions.partitioned && !conditions.partitioned;
		network.conditions.latency = conditions.latency;
		network.conditions.loss = conditions.loss;
		network.conditions.duplicate = conditions.duplicate;
		if (partitionEnds) network.heal(performance.now());
		network.conditions.partitioned = conditions.partitioned;
		surface?.wake();
	});

	$effect(() => {
		if (autopilot) surface?.wake();
	});

	function refresh() {
		const [a, b] = replicas;
		digests = [a.map.digest(), b.map.digest()];
		converged = digests[0] === digests[1];
		let diff = 0;
		for (let y = 0; y < ROWS; y++)
			for (let x = 0; x < COLS; x++) if (a.map.get(`${x},${y}`) !== b.map.get(`${x},${y}`)) diff++;
		differing = diff;
		clocks = [encode(a.clock.last), encode(b.clock.last)];
		stats = { ...network.stats, inFlight: network.inFlight.length };
	}

	// Layout: two grids and the wire between them, side by side or stacked.
	let layout = { cell: 10, grids: [{ x: 0, y: 0 }, { x: 0, y: 0 }], vertical: false, wire: [0, 0, 0, 0] };

	function measure(width: number, height: number) {
		const vertical = width < 560;
		// Top: clear of the HUD. Each grid carries a caption above it.
		const top = 44;
		const caption = 22;
		const side = vertical ? 20 : 28;
		const gap = vertical ? 44 : Math.max(72, width * 0.1);
		const usableH = height - top - side;
		const cell = vertical
			? Math.floor(Math.min((width - side * 2) / COLS, (usableH - gap - caption * 2) / (ROWS * 2)))
			: Math.floor(Math.min((width - side * 2 - gap) / (COLS * 2), (usableH - caption) / ROWS));
		const gw = cell * COLS;
		const gh = cell * ROWS;
		const total = vertical ? [gw, gh * 2 + gap + caption * 2] : [gw * 2 + gap, gh + caption];
		const ox = (width - total[0]) / 2;
		const oy = top + (usableH - total[1]) / 2 + caption;
		const grids = vertical
			? [
					{ x: ox, y: oy },
					{ x: ox, y: oy + gh + gap + caption }
				]
			: [
					{ x: ox, y: oy },
					{ x: ox + gw + gap, y: oy }
				];
		const wire = vertical
			? [ox + gw / 2, oy + gh + 8, ox + gw / 2, oy + gh + gap + caption - 26]
			: [ox + gw + 8, oy + gh / 2, ox + gw + gap - 8, oy + gh / 2];
		layout = { cell, grids, vertical, wire };
	}

	function draw(ctx: CanvasRenderingContext2D, width: number, height: number, now: number) {
		const { cell, grids, wire, vertical } = layout;
		ctx.fillStyle = palette.bg;
		ctx.fillRect(0, 0, width, height);
		ctx.font = '500 11px "IBM Plex Mono", ui-monospace, monospace';
		ctx.textBaseline = 'bottom';

		replicas.forEach((replica, r) => {
			const { x: gx, y: gy } = grids[r];
			ctx.fillStyle = palette.fg3;
			ctx.fillText(`REPLICA ${r === 0 ? 'A' : 'B'}  ·  ${digests[r]}`, gx, gy - 8);
			for (let y = 0; y < ROWS; y++) {
				for (let x = 0; x < COLS; x++) {
					const key = `${x},${y}`;
					const value = replica.map.get(key);
					const px = gx + x * cell;
					const py = gy + y * cell;
					if (value) {
						ctx.fillStyle = palette.inks[value - 1] ?? palette.accent;
						ctx.fillRect(px + 1, py + 1, cell - 2, cell - 2);
					}
					const flash = flashes[r].get(key);
					if (flash !== undefined) {
						const t = (now - flash) / FLASH_MS;
						if (t >= 1) flashes[r].delete(key);
						else {
							ctx.strokeStyle = palette.accent;
							ctx.globalAlpha = 1 - t;
							ctx.lineWidth = 2;
							ctx.strokeRect(px + 1, py + 1, cell - 2, cell - 2);
							ctx.globalAlpha = 1;
						}
					}
				}
			}
			ctx.strokeStyle = palette.line;
			ctx.lineWidth = 1;
			ctx.beginPath();
			for (let x = 0; x <= COLS; x++) {
				ctx.moveTo(gx + x * cell + 0.5, gy);
				ctx.lineTo(gx + x * cell + 0.5, gy + ROWS * cell);
			}
			for (let y = 0; y <= ROWS; y++) {
				ctx.moveTo(gx, gy + y * cell + 0.5);
				ctx.lineTo(gx + COLS * cell, gy + y * cell + 0.5);
			}
			ctx.stroke();
		});

		// The wire, and every message on it.
		const [x0, y0, x1, y1] = wire;
		ctx.strokeStyle = conditions.partitioned ? palette.fg3 : palette.line;
		ctx.lineWidth = 1;
		ctx.setLineDash(conditions.partitioned ? [3, 5] : []);
		for (const offset of [-5, 5]) {
			ctx.beginPath();
			ctx.moveTo(x0 + (vertical ? offset : 0), y0 + (vertical ? 0 : offset));
			ctx.lineTo(x1 + (vertical ? offset : 0), y1 + (vertical ? 0 : offset));
			ctx.stroke();
		}
		ctx.setLineDash([]);
		if (conditions.partitioned) {
			ctx.fillStyle = palette.fg3;
			ctx.textAlign = 'center';
			ctx.fillText('PARTITION', (x0 + x1) / 2, (y0 + y1) / 2 - 10);
			ctx.textAlign = 'start';
		}
		for (const flight of network.inFlight) {
			const forward = flight.from === replicas[0].id;
			const span = Math.max(1, flight.deliverAt - flight.sent);
			let t = Math.min(1, Math.max(0, (now - flight.sent) / span));
			if (conditions.partitioned) t = Math.min(t, 0.5);
			const progress = forward ? t : 1 - t;
			const offset = forward ? -5 : 5;
			const x = x0 + (x1 - x0) * progress + (vertical ? offset : 0);
			const y = y0 + (y1 - y0) * progress + (vertical ? 0 : offset);
			ctx.beginPath();
			ctx.arc(x, y, flight.message.kind === 'state' ? 4 : 2.5, 0, Math.PI * 2);
			if (flight.message.kind === 'state') {
				ctx.strokeStyle = palette.fg3;
				ctx.stroke();
			} else {
				ctx.fillStyle = palette.accent;
				ctx.fill();
			}
		}
	}

	onMount(() => {
		const ctx = canvas.getContext('2d')!;
		let lastGossip = performance.now();
		let lastRefresh = 0;
		// Declared before the surface: its first frame reads it.
		let painting: { index: 0 | 1; value: number | null } | null = null;
		let walkers: { r: number; x: number; y: number; ink: number; until: number }[] = [];
		const random = mulberry32(99);

		const deliver = (index: 0 | 1) => (message: Message) => {
			const changed = replicas[index].receive(message);
			const now = performance.now();
			for (const key of changed) flashes[index].set(key, now);
		};
		network.join(replicas[0].id, deliver(0));
		network.join(replicas[1].id, deliver(1));

		// Cross-tab: replica A also talks to every other open tab.
		const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('mk01-sense-grid');
		const seen = new Map<string, number>();
		if (channel) {
			channel.onmessage = ({ data }: MessageEvent<Message | { kind: 'hello'; from: string }>) => {
				seen.set(data.from, performance.now());
				peers = seen.size;
				if (data.kind === 'hello') channel.postMessage(replicas[0].snapshot());
				else deliver(0)(data);
				surface?.wake();
			};
			channel.postMessage({ kind: 'hello', from: replicas[0].id });
		}

		const send = (index: 0 | 1, message: Message | null) => {
			if (!message) return;
			network.broadcast(replicas[index].id, message, performance.now());
			if (index === 0) channel?.postMessage(message);
		};

		const paint = (index: 0 | 1, x: number, y: number, value: number | null) => {
			if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
			send(index, replicas[index].write(`${x},${y}`, value));
			surface?.wake();
		};

		surface = createSurface(canvas, {
			resize: ({ width, height }) => measure(width, height),
			theme() {
				const t = readTokens(canvas, {
					bg: '--bg-raised',
					line: '--line-strong',
					fg: '--fg',
					fg3: '--fg-3',
					accent: '--accent'
				});
				palette = {
					bg: css(t.bg),
					line: css(t.line),
					fg3: css(t.fg3),
					accent: css(t.accent),
					inks: [t.fg, t.accent, rotateHue(t.accent, 140), rotateHue(t.accent, -70)].map(css)
				};
				swatches = palette.inks;
			},
			frame() {
				const now = performance.now();
				if (now - lastGossip > GOSSIP_MS) {
					lastGossip = now;
					send(0, replicas[0].snapshot());
					send(1, replicas[1].snapshot());
				}
				if (autopilot) {
					if (!walkers.length) {
						walkers = [0, 1, 0, 1].map((r, i) => ({
							r,
							x: Math.floor(random() * COLS),
							y: Math.floor(random() * ROWS),
							ink: (i % 4) + 1,
							until: now + 2600
						}));
					}
					for (const w of walkers) {
						if (random() < 0.5) {
							w.x = (w.x + (random() < 0.5 ? 1 : COLS - 1)) % COLS;
						} else {
							w.y = (w.y + (random() < 0.5 ? 1 : ROWS - 1)) % ROWS;
						}
						paint(w.r as 0 | 1, w.x, w.y, w.ink);
					}
					if (now > walkers[0].until) {
						walkers = [];
						autopilot = false;
					}
				}
				network.tick(now);
				// Reactive readouts at 10 Hz; the canvas at full rate.
				if (now - lastRefresh > 100) {
					lastRefresh = now;
					refresh();
				}
				const { width, height } = surface!.size;
				ctx.setTransform(surface!.size.dpr, 0, 0, surface!.size.dpr, 0, 0);
				draw(ctx, width, height, now);
				// Sleep only when there is nothing left to show: no traffic, no flashes, no divergence.
				const busy =
					network.inFlight.length > 0 ||
					flashes[0].size + flashes[1].size > 0 ||
					autopilot ||
					painting !== null ||
					replicas[0].map.digest() !== replicas[1].map.digest();
				if (!busy) refresh();
				return busy;
			}
		});

		// Pointer → cell on whichever replica is underneath.
		const hit = (event: PointerEvent) => {
			const rect = canvas.getBoundingClientRect();
			const px = event.clientX - rect.left;
			const py = event.clientY - rect.top;
			for (const index of [0, 1] as const) {
				const { x, y } = layout.grids[index];
				const cx = Math.floor((px - x) / layout.cell);
				const cy = Math.floor((py - y) / layout.cell);
				if (cx >= 0 && cy >= 0 && cx < COLS && cy < ROWS) return { index, cx, cy };
			}
			return null;
		};
		// A stroke may begin off the grid; it binds to the first replica it touches.
		let pressed = false;
		const begin = (target: NonNullable<ReturnType<typeof hit>>) => {
			const current = replicas[target.index].map.get(`${target.cx},${target.cy}`);
			// Pressing on a cell of the current ink erases; otherwise paints.
			painting = { index: target.index, value: current === ink ? null : ink };
		};
		const down = (event: PointerEvent) => {
			pressed = true;
			canvas.setPointerCapture(event.pointerId);
			move(event);
		};
		const move = (event: PointerEvent) => {
			if (!pressed) return;
			const target = hit(event);
			if (!target) return;
			if (!painting) begin(target);
			if (target.index === painting!.index) paint(target.index, target.cx, target.cy, painting!.value);
		};
		const up = () => {
			pressed = false;
			painting = null;
		};
		canvas.addEventListener('pointerdown', down);
		canvas.addEventListener('pointermove', move);
		canvas.addEventListener('pointerup', up);
		canvas.addEventListener('pointercancel', up);

		return () => {
			canvas.removeEventListener('pointerdown', down);
			canvas.removeEventListener('pointermove', move);
			canvas.removeEventListener('pointerup', up);
			canvas.removeEventListener('pointercancel', up);
			channel?.close();
			surface?.destroy();
		};
	});

	const inks = [
		{ value: 1, label: 'Ink' },
		{ value: 2, label: 'Accent' },
		{ value: 3, label: 'Third' },
		{ value: 4, label: 'Fourth' }
	];
</script>

<Instrument
	label="Two CRDT replicas joined by a simulated network"
	hudLeft={converged ? `Converged · ${digests[0]}` : `Diverged · ${differing} cells differ`}
	hudRight="{stats.inFlight} in flight"
	aspect="16 / 10"
	aspectMobile="4 / 5"
>
	{#snippet stage()}
		<canvas bind:this={canvas} aria-hidden="true"></canvas>
		<p class="sr-only">
			Two grids, replica A and replica B, connected by a wire carrying sync messages. Draw on
			either grid.
		</p>
		<p class="sr-only" aria-live="polite">
			{converged ? 'Replicas converged.' : `Replicas differ in ${differing} cells.`}
		</p>
	{/snippet}

	{#snippet controls()}
		<div>
			<p class="field-label">Ink</p>
			<div class="inks" role="group" aria-label="Ink">
				{#each inks as option, i (option.value)}
					<button
						type="button"
						aria-pressed={ink === option.value}
						aria-label={option.label}
						class="swatch"
						style:--swatch={swatches[i] ?? 'var(--fg)'}
						onclick={() => (ink = option.value)}
					></button>
				{/each}
			</div>
			<p class="hint">Press a cell of the same ink to erase it — deletes are writes too.</p>
		</div>
		<Range
			id="sg-latency"
			label="Latency"
			bind:value={conditions.latency}
			min={0}
			max={2000}
			step={10}
			format={(v) => `${v} ms`}
		/>
		<Range
			id="sg-loss"
			label="Packet loss"
			bind:value={conditions.loss}
			min={0}
			max={0.6}
			step={0.01}
			format={(v) => `${Math.round(v * 100)}%`}
		/>
		<Range
			id="sg-dup"
			label="Duplication"
			bind:value={conditions.duplicate}
			min={0}
			max={0.5}
			step={0.01}
			format={(v) => `${Math.round(v * 100)}%`}
		/>
		<Toggle
			id="sg-partition"
			label="Partition the network"
			bind:checked={conditions.partitioned}
		/>
		<div>
			<button
				type="button"
				class="button button--quiet wide"
				disabled={autopilot}
				onclick={() => (autopilot = true)}
			>
				Concurrent edits on both sides
			</button>
		</div>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Sent</dt><dd>{stats.sent}</dd></div>
			<div><dt>Delivered</dt><dd>{stats.delivered}</dd></div>
			<div><dt>Dropped</dt><dd>{stats.dropped}</dd></div>
			<div><dt>Duplicated</dt><dd>{stats.duplicated}</dd></div>
			<div><dt>HLC · A</dt><dd class="stamp" title={clocks[0]}>{clocks[0].slice(0, 14) || '--'}</dd></div>
			<div><dt>Other tabs</dt><dd>{peers}</dd></div>
		</dl>
	{/snippet}
</Instrument>

<style>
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

	.wide {
		width: 100%;
	}

	.stamp {
		overflow: hidden;
		text-overflow: ellipsis;
	}
</style>
