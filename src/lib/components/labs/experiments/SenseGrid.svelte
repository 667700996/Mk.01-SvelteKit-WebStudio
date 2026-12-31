<!--
	Sense Grid — two replicas of a CRDT, joined by a network you can break.
	Paint on either side. Messages travel visibly down the wire with random
	latency, out of order, duplicated or lost; partition the link, edit both
	sides, heal it, and watch them converge on identical state. Open a second
	tab and replica A syncs across tabs too, over BroadcastChannel.

	Every order asks whether that can ever fail. It plays all the schedules there
	are for a few writes to one cell, on the same replicas, and draws each state
	it meets. Take one of the three rules away, and it finds the shortest way for
	things to go wrong.
-->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { readTokens, rotateHue, type RGB } from '$lib/engine/color';
	import {
		check,
		NAMES,
		play,
		schedule,
		DIFFER,
		WRONG,
		origin,
		step,
		type News,
		type Question,
		type Ring,
		type Told,
		type Verdict,
		wrong
	} from '$lib/engine/crdt/check';
	import { encode, RULES } from '$lib/engine/crdt/hlc';
	import { Network } from '$lib/engine/crdt/network';
	import { Replica, type SyncMessage } from '$lib/engine/crdt/replica';
	import { createTree, type TreeScene } from '$lib/engine/crdt/tree';
	import { createDesk, type Desk } from '$lib/engine/desk';
	import { mountScene } from '$lib/engine/gl';
	import { mulberry32 } from '$lib/engine/random';
	import { createSurface, type Surface } from '$lib/engine/surface';
	import { follow, say } from '../address';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import Toggle from '../controls/Toggle.svelte';

	type Mode = 'wire' | 'orders';
	const modes = [
		{ value: 'wire', label: 'One network' },
		{ value: 'orders', label: 'Every order' }
	] as const;
	let mode = $state<Mode>('wire');
	// A link can open the search: /labs/sense-grid#orders
	follow((said, first) => {
		if (said.orders !== undefined) mode = 'orders';
		else if (!first) mode = 'wire';
	});
	function turnTo(next: Mode) {
		mode = next;
		say({ orders: next === 'orders' ? '' : undefined });
	}

	// Every order ----------------------------------------------------------------

	const asked: Question = { replicas: 2, writes: 3, times: 3, copies: 1, rules: { ...RULES } };
	const whole = (question: Question) => ({ ...question, rules: { ...question.rules } });
	let question = $state(whole(asked));
	const isAsked = $derived(JSON.stringify(question) === JSON.stringify(asked));

	/** The question that the rings below answer. */
	let asking = $state.raw<Question>(asked);
	let rings = $state.raw<Ring[]>([]);
	let verdict = $state.raw<Verdict | null>(null);
	/** The state whose schedule is told: how many moves deep, and its place in that ring. */
	let chosen = $state.raw<{ depth: number; place: number } | null>(null);
	let colours = $state({ empty: '', writes: [] as string[], differ: '', wrong: '' });
	/** Why there is no picture, if there is none. The rest of the lab does without. */
	let blank = $state('');
	/** States found so far, while the ring in hand is still open. */
	let soFar = $state(1);
	let thread = $state('--');
	let spokenOrders = $state('');
	let failed = $state('');
	let tree: TreeScene | null = null;
	let desk: Desk<Question> | null = null;

	const states = $derived(rings.reduce((sum, { moves }) => sum + moves.length, 1));
	const way = $derived(chosen && schedule(rings, chosen.depth, chosen.place));
	const told = $derived(way && play(way.moves, asking.replicas, asking.rules));
	/** Does the play end as the search said it does? */
	const agrees = $derived.by(() => {
		if (!chosen || !told) return null;
		const [first, ...rest] = told.shows;
		const show = rest.some((other) => other !== first) ? DIFFER : first === null ? 0 : first + 1;
		return (rings[chosen.depth - 1].shows[chosen.place] & ~WRONG) === show;
	});

	const number = (n: number) => n.toLocaleString('en');
	const plural = (n: number, word: string) => `${number(n)} ${word}${n === 1 ? '' : 's'}`;
	const tell = ({ kind, write, again }: Told) =>
		kind === 'write'
			? `writes ${write + 1}`
			: kind === 'delete'
				? `deletes, as ${write + 1}`
				: `gets ${write + 1}${again ? ' again' : ''}`;
	const showing = (write: number | null) => (write === null ? 'nothing' : String(write + 1));

	/** What is wrong with the chosen state. */
	const fault = $derived(
		way &&
			wrong(
				way.moves.reduce((world, move) => step(world, move, asking.rules), origin(asking.replicas))
			)
	);
	const why = $derived.by(() => {
		if (!told || !verdict) return '';
		if (!fault) return verdict.failure ? 'The state at the end of this schedule is sound.' : '';
		const { kind, who, newer } = fault;
		const has = who.map((at) => `${NAMES[at]} shows ${showing(told.shows[at])}`).join(' and ');
		return kind === 'agree'
			? `${has}, though both have had the same writes. Sending them again will not settle it.`
			: `${has}, though it has had ${newer! + 1}, made by a replica that had seen ${told.shows[who[0]] === null ? 'the deletion' : 'it'}.`;
	});
	const SOUND =
		'Sound: replicas that have had the same writes show the same, and no write gives way to one that its author had seen.';
	const finding = $derived.by(() => {
		if (!verdict) return 'Trying every order…';
		const { failure, complete } = verdict;
		const last = rings[rings.length - 1].moves.length;
		if (failure)
			return `It can go wrong after ${plural(rings.length, 'move')}, in ${plural(failure.among, 'state')} of ${number(last)}.`;
		if (complete) return `No order goes wrong: all ${number(states)} states are sound.`;
		return `Nothing wrong in the first ${number(states)} states, nor in any schedule of up to ${plural(rings.length - 1, 'move')}. There are more.`;
	});
	const lacking = $derived(!Object.values(asking.rules).every(Boolean));
	const note = $derived(
		!verdict || verdict.failure
			? ''
			: lacking
				? 'This case is too small to show what the missing rule is for. Try more writes.'
				: SOUND
	);

	/** The same way round the circle, in another ring. */
	const share = (depth: number) =>
		chosen
			? Math.floor(
					((chosen.place + 0.5) / rings[chosen.depth - 1].moves.length) *
						rings[depth - 1].moves.length
				)
			: 0;

	function choose(depth: number, place: number) {
		chosen = { depth, place: Math.min(place, rings[depth - 1].moves.length - 1) };
	}

	function showFailure() {
		choose(rings.length, verdict!.failure!.place);
	}

	onMount(() => {
		desk = createDesk<Question, News>(
			() =>
				new Worker(new URL('$lib/engine/crdt/check.worker.ts', import.meta.url), {
					type: 'module'
				}),
			async () => check,
			{
				news(news) {
					if (news.type === 'working') return void (soFar = news.states);
					if (news.type === 'ring') return void (rings = [...rings, news]);
					verdict = news;
					thread = desk!.thread === 'worker' ? 'Web Worker' : 'Main';
					if (news.failure) showFailure();
					else choose(rings.length, Math.floor(rings[rings.length - 1].moves.length * 0.38));
					spokenOrders = `${finding} ${why || note}`;
				},
				failed: (reason) => (spokenOrders = failed = `The search stopped: ${reason}`)
			}
		);
		return () => desk?.destroy();
	});

	$effect(() => {
		if (mode !== 'orders') return;
		const next = $state.snapshot(question);
		untrack(() => {
			asking = next;
			rings = [];
			verdict = chosen = null;
			spokenOrders = failed = '';
			soFar = 1;
			desk?.start(next);
		});
		return () => desk?.stop();
	});
	// What they depend on comes first: the tree itself is no state, and may not be there yet.
	$effect(() => {
		const now = rings;
		tree?.show(now);
	});
	$effect(() => {
		const [places, broken] = [way?.places ?? [], !!verdict?.failure];
		tree?.light(places, broken);
	});

	const runTree: Attachment<HTMLCanvasElement> = (canvas) =>
		untrack(() => {
			const stop = mountScene(
				canvas,
				() =>
					createTree(canvas, {
						onInks: (inks) => (colours = inks),
						onPick: choose
					}),
				{
					start(scene) {
						blank = '';
						tree = scene;
						scene.show(rings);
						scene.light(way?.places ?? [], !!verdict?.failure);
					},
					lost() {
						tree = null;
						blank = 'The browser took the graphics context away. The picture returns when it does.';
					},
					fail: (reason) => (blank = `No picture here: ${reason}`)
				}
			);
			return () => {
				stop();
				tree = null;
				blank = '';
			};
		});

	// One network ----------------------------------------------------------------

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
	label={mode === 'wire'
		? 'Two CRDT replicas joined by a simulated network'
		: 'Every order in which messages can arrive'}
	hudLeft={mode === 'orders'
		? plural(verdict ? states : Math.max(states, soFar), 'state')
		: converged
			? `Converged · ${digests[0]}`
			: `Diverged · ${differing} cells differ`}
	hudRight={mode === 'orders'
		? verdict
			? verdict.failure
				? 'Goes wrong'
				: verdict.complete
					? 'All sound'
					: 'Sound so far'
			: 'Searching'
		: `${stats.inFlight} in flight`}
	aspect="16 / 10"
	aspectMobile="4 / 5"
	grows={mode === 'orders'}
	onreset={mode === 'orders' ? () => (question = whole(asked)) : undefined}
	resetDisabled={isAsked}
>
	{#snippet stage()}
		<div class="scene" class:away={mode !== 'wire'}>
			<canvas bind:this={canvas} aria-hidden="true"></canvas>
			<p class="sr-only">
				Two grids, replica A and replica B, connected by a wire carrying sync messages. Draw on
				either grid.
			</p>
			<p class="sr-only" aria-live="polite">
				{converged ? 'Replicas converged.' : `Replicas differ in ${differing} cells.`}
			</p>
		</div>
		{#if mode === 'orders'}
			<div class="orders">
				<div class="picture">
					<div class="tree">
						<canvas {@attach runTree} aria-hidden="true"></canvas>
						{#if blank}<p class="blank" role="status">{blank}</p>{/if}
					</div>
					{#if !blank}
						<p class="legend">
							<span>A dot is a state. All show</span>
							{#each { length: asking.writes }, write (write)}
								<span class="key" style:--ink={colours.writes[write]}>{write + 1}</span>
							{/each}
							<span class="key" style:--ink={colours.empty}>nothing</span>
							<span class="key" style:--ink={colours.differ}>they differ</span>
							{#if verdict?.failure}
								<span class="key hollow" style:--ink={colours.wrong}>wrong</span>
							{/if}
						</p>
					{/if}
				</div>
				<div class="schedule">
					<p class="finding">{failed || finding}</p>
					{#if note}<p class="why">{note}</p>{/if}
					{#if told}
						<div class="names" style:--lanes={asking.replicas} aria-hidden="true">
							{#each { length: asking.replicas }, lane (lane)}<span>{NAMES[lane]}</span>{/each}
						</div>
						<ol style:--lanes={asking.replicas} aria-label="The schedule">
							{#each told.told as move, i (i)}
								<li>
									{#each { length: asking.replicas }, lane (lane)}
										<span class="lane" aria-hidden="true">
											{#if lane === move.at}
												<span
													class="mark"
													class:arrives={move.kind === 'arrive'}
													class:deletes={move.kind === 'delete'}
													style:--ink={colours.writes[move.write]}
												></span>
											{/if}
										</span>
									{/each}
									<span class="move">{NAMES[move.at]} {tell(move)}</span>
									<span class="then">clock {move.time}, shows {showing(move.shows)}</span>
								</li>
							{/each}
						</ol>
						{#if why}<p class="why">{why}</p>{/if}
						{#if verdict?.failure && !fault}
							<button type="button" class="button button--quiet" onclick={showFailure}>
								Show the failure
							</button>
						{/if}
					{/if}
				</div>
			</div>
			<p class="sr-only" aria-live="polite">{spokenOrders}</p>
		{/if}
	{/snippet}

	{#snippet controls()}
		<Segmented name="sg-mode" legend="Mode" options={modes} bind:value={() => mode, turnTo} />
		{#if mode === 'orders'}
			<div>
				<p class="field-label">Rules</p>
				<p class="hint above">Take one away to see what it is for.</p>
				<div class="rules">
					<Toggle id="sg-learn" label="Clocks learn from messages" bind:checked={question.rules.learn} />
					<Toggle id="sg-names" label="Names settle a tie" bind:checked={question.rules.names} />
					<Toggle id="sg-marks" label="Deleting leaves a mark" bind:checked={question.rules.marks} />
				</div>
			</div>
			<Range
				id="sg-depth"
				label="Look at move"
				min={1}
				max={Math.max(2, rings.length)}
				step={1}
				format={(v) => `${v} of ${rings.length}`}
				bind:value={() => chosen?.depth ?? 1, (depth) => verdict && choose(depth, share(depth))}
			/>
			<Range
				id="sg-place"
				label="State after it"
				min={1}
				max={chosen ? Math.max(2, rings[chosen.depth - 1].moves.length) : 2}
				step={1}
				format={(v) => `${number(v)} of ${number(chosen ? rings[chosen.depth - 1].moves.length : 1)}`}
				bind:value={() => (chosen?.place ?? 0) + 1, (place) => chosen && choose(chosen.depth, place - 1)}
			/>
			<Range id="sg-replicas" label="Replicas" min={2} max={3} step={1} format={String} bind:value={question.replicas} />
			<Range id="sg-writes" label="Writes" min={1} max={4} step={1} format={String} bind:value={question.writes} />
			<Range
				id="sg-times"
				label="Times a clock can say"
				min={1}
				max={3}
				step={1}
				format={String}
				bind:value={question.times}
			/>
			<Range
				id="sg-copies"
				label="Arrivals per message"
				min={1}
				max={2}
				step={1}
				format={(v) => (v === 1 ? 'once' : 'up to twice')}
				bind:value={question.copies}
			/>
		{:else}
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
		{/if}
	{/snippet}

	{#snippet telemetry()}
		{#if mode === 'orders'}
			<dl>
				<div><dt>States</dt><dd>{number(states)}</dd></div>
				<div><dt>Moves tried</dt><dd>{verdict ? number(verdict.tried) : '--'}</dd></div>
				<div><dt>{verdict?.complete ? 'Longest' : 'Reached'}</dt><dd>{plural(rings.length, 'move')}</dd></div>
				<div><dt>Search time</dt><dd>{verdict ? `${number(Math.round(verdict.took))} ms` : '--'}</dd></div>
				<div><dt>Thread</dt><dd>{thread}</dd></div>
				<div><dt>Played live</dt><dd>{agrees === null ? '--' : agrees ? 'Same end' : 'Differs'}</dd></div>
			</dl>
		{:else}
		<dl>
			<div><dt>Sent</dt><dd>{stats.sent}</dd></div>
			<div><dt>Delivered</dt><dd>{stats.delivered}</dd></div>
			<div><dt>Dropped</dt><dd>{stats.dropped}</dd></div>
			<div><dt>Duplicated</dt><dd>{stats.duplicated}</dd></div>
			<div><dt>HLC · A</dt><dd class="stamp" title={clocks[0]}>{clocks[0].slice(0, 14) || '--'}</dd></div>
			<div><dt>Other tabs</dt><dd>{peers}</dd></div>
		</dl>
		{/if}
	{/snippet}
</Instrument>

<style>
	.scene {
		position: absolute;
		inset: 0;
	}

	.away {
		visibility: hidden;
	}

	/* As tall as the other mode, or taller if the schedule or the text needs it. */
	.orders {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(15rem, 1fr);
		min-height: min(62.5cqi, max(26rem, calc(100svh - 17rem)));
		padding-top: 2.75rem;
	}

	.picture {
		display: flex;
		flex-direction: column;
	}

	.tree {
		position: relative;
		flex: 1;
		min-height: 12rem;
	}

	.blank {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		padding: var(--space-6);
		color: var(--fg-2);
		font-size: var(--text-small);
		text-align: center;
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-3);
		padding: var(--space-2) var(--space-4) var(--space-4);
		color: var(--fg-2);
		font-size: 0.75rem;
	}

	.key {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}

	.key::before {
		content: '';
		width: 0.6rem;
		height: 0.6rem;
		border: 2px solid var(--ink);
		border-radius: 50%;
		background: var(--ink);
		forced-color-adjust: none;
	}

	.hollow::before {
		background: none;
	}

	.schedule {
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding: 0 var(--space-5) var(--space-4) 0;
	}

	.schedule .button {
		align-self: start;
		margin-top: var(--space-3);
	}

	.finding {
		font-size: 1rem;
		font-weight: 560;
		line-height: 1.35;
	}

	.why {
		margin-top: var(--space-2);
		color: var(--fg-2);
		font-size: 0.8125rem;
		line-height: 1.45;
	}

	ol {
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--font-mono);
		font-size: 0.75rem;
	}

	.names,
	li {
		display: grid;
		grid-template-columns: repeat(var(--lanes), 1.25rem) minmax(0, 1fr) auto;
		align-items: center;
	}

	li {
		min-height: 1.6rem;
	}

	.names {
		margin: var(--space-3) 0 var(--space-1);
		color: var(--fg-3);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		text-align: center;
	}

	.move {
		padding-left: var(--space-2);
	}

	.then {
		padding-left: var(--space-2);
		color: var(--fg-3);
	}

	/* A lane is a replica's life, from top to bottom. */
	.lane {
		position: relative;
		align-self: stretch;
		background: linear-gradient(var(--line-strong), var(--line-strong)) center / 1px 100% no-repeat;
		forced-color-adjust: none;
	}

	.mark {
		position: absolute;
		inset: 50% auto auto 50%;
		width: 0.7rem;
		height: 0.7rem;
		border: 2px solid var(--ink);
		border-radius: 50%;
		background: var(--ink);
		translate: -50% -50%;
		forced-color-adjust: none;
	}

	.arrives {
		background: var(--bg-raised);
	}

	.deletes {
		border-radius: 0;
	}

	@media (max-width: 47.99rem) {
		.orders {
			grid-template-columns: 1fr;
			min-height: 0;
		}

		.tree {
			flex: none;
			aspect-ratio: 1;
		}

		.schedule {
			justify-content: start;
			min-height: 24rem;
			padding: var(--space-2) var(--space-4) var(--space-5);
		}
	}

	/* No room for both halves of a line: what the replica shows goes below. */
	@container (max-width: 20rem) {
		li {
			grid-template-columns: repeat(var(--lanes), 1.25rem) minmax(0, 1fr);
		}

		.lane {
			grid-row: span 2;
		}

		.then {
			grid-column: -2 / -1;
			padding-bottom: var(--space-2);
		}
	}

	.rules {
		display: grid;
		gap: var(--space-3);
	}

	.above {
		margin: 0 0 var(--space-3);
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
