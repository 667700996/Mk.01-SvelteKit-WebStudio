<!--
	Quantum Docs — a document whose numbers are formulas. Drag a number (or
	focus it and use the arrow keys) and every figure that depends on it
	recomputes, in topological order, and only those. The source of every
	cell is editable on the right; the graph beneath it is drawn from the
	live dependency structure, not from a picture.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { Sheet, type Cell } from '$lib/engine/calc/sheet';

	interface Input {
		name: string;
		min: number;
		max: number;
		step: number;
		unit: string;
	}

	const inputs: Input[] = [
		{ name: 'scripts', min: 0, max: 2000, step: 5, unit: 'KB' },
		{ name: 'images', min: 0, max: 5000, step: 10, unit: 'KB' },
		{ name: 'fonts', min: 0, max: 400, step: 5, unit: 'KB' },
		{ name: 'bandwidth', min: 0.5, max: 100, step: 0.5, unit: 'Mbps' },
		{ name: 'rtt', min: 5, max: 600, step: 5, unit: 'ms' }
	];

	const definitions: Record<string, string> = {
		scripts: '180',
		images: '420',
		fonts: '60',
		bandwidth: '9',
		rtt: '150',
		weight: 'scripts + images + fonts',
		handshake: 'rtt * 3',
		download: 'weight * 8 / bandwidth',
		parse: 'scripts * 1.2',
		lcp: 'handshake + download + parse * 0.4',
		budget: '2500',
		verdict: 'lcp <= budget ? "inside the budget" : lcp <= 4000 ? "over budget" : "far over budget"',
		headroom: 'abs(budget - lcp)'
	};

	const sheet = new Sheet(definitions);
	let version = $state(0);
	let pulse = $state(0);
	let draft = $state('');
	let draftError = $state('');
	// Open on one edit's worth of work, not the full build, in the prerender and here alike.
	sheet.set('scripts', definitions.scripts);
	// Timings are measured in this browser, never shown from the prerender.
	let measured = $state(false);
	onMount(() => {
		measured = true;
	});

	const cells = $derived.by(() => {
		void version;
		return [...sheet.cells.values()];
	});
	const report = $derived.by(() => {
		void version;
		return sheet.last;
	});

	function commit(name: string, source: string) {
		sheet.set(name, source);
		version += 1;
		pulse += 1;
	}

	const value = (name: string) => {
		void version;
		return sheet.get(name);
	};

	function format(name: string, kind: 'ms' | 'kb' | 'text') {
		void version;
		const cell = sheet.cells.get(name);
		if (!cell || cell.error) return '⚠ error';
		const v = cell.value;
		if (typeof v !== 'number') return String(v);
		if (kind === 'kb') return `${Math.round(v).toLocaleString('en')} KB`;
		if (kind === 'ms') return v >= 1000 ? `${(v / 1000).toFixed(2)} s` : `${Math.round(v)} ms`;
		return String(Math.round(v * 100) / 100);
	}

	// Scrubbing ---------------------------------------------------------------

	function scrub(node: HTMLElement, input: Input) {
		let startX = 0;
		let startValue = 0;
		let dragging = false;

		const set = (next: number) => {
			const clamped = Math.min(input.max, Math.max(input.min, next));
			const rounded = Math.round(clamped / input.step) * input.step;
			commit(input.name, String(+rounded.toFixed(4)));
		};
		const down = (event: PointerEvent) => {
			dragging = true;
			startX = event.clientX;
			startValue = Number(sheet.get(input.name)) || 0;
			node.setPointerCapture(event.pointerId);
			event.preventDefault();
		};
		const move = (event: PointerEvent) => {
			if (!dragging) return;
			// One step per 3 px; hold Shift for ten times finer.
			const steps = Math.round((event.clientX - startX) / (event.shiftKey ? 30 : 3));
			set(startValue + steps * input.step);
		};
		const up = () => (dragging = false);
		const key = (event: KeyboardEvent) => {
			const current = Number(sheet.get(input.name)) || 0;
			const delta: Record<string, number> = {
				ArrowRight: 1,
				ArrowUp: 1,
				ArrowLeft: -1,
				ArrowDown: -1,
				PageUp: 10,
				PageDown: -10
			};
			if (event.key === 'Home') set(input.min);
			else if (event.key === 'End') set(input.max);
			else if (event.key in delta) set(current + delta[event.key] * input.step);
			else return;
			event.preventDefault();
		};
		node.addEventListener('pointerdown', down);
		node.addEventListener('pointermove', move);
		node.addEventListener('pointerup', up);
		node.addEventListener('keydown', key);
		return {
			destroy() {
				node.removeEventListener('pointerdown', down);
				node.removeEventListener('pointermove', move);
				node.removeEventListener('pointerup', up);
				node.removeEventListener('keydown', key);
			}
		};
	}

	const input = (name: string) => inputs.find((i) => i.name === name)!;

	// Adding a cell -------------------------------------------------------------

	function add(event: SubmitEvent) {
		event.preventDefault();
		const match = /^\s*([A-Za-z_]\w*)\s*=\s*(.+)$/.exec(draft);
		if (!match) {
			draftError = 'Write it as name = formula, e.g. total = weight * 2';
			return;
		}
		draftError = '';
		commit(match[1], match[2]);
		draft = '';
	}

	// Graph layout --------------------------------------------------------------

	const graph = $derived.by(() => {
		void version;
		const layers = sheet.layers();
		const columns = new Map<number, string[]>();
		for (const [name, depth] of layers) {
			if (!columns.has(depth)) columns.set(depth, []);
			columns.get(depth)!.push(name);
		}
		const depthCount = Math.max(...columns.keys()) + 1;
		const tallest = Math.max(...[...columns.values()].map((c) => c.length));
		const W = 440;
		const H = Math.max(140, tallest * 30 + 20);
		const position = new Map<string, { x: number; y: number }>();
		for (const [depth, names] of columns) {
			names.forEach((name, i) => {
				position.set(name, {
					x: 12 + (depth / Math.max(1, depthCount - 1)) * (W - 84),
					y: ((i + 0.5) * H) / names.length
				});
			});
		}
		// Edges are horizontal-tangent cubics from a dependency to its reader.
		const edges: { d: string; key: string }[] = [];
		for (const cell of sheet.cells.values()) {
			for (const dep of cell.deps) {
				const a = position.get(dep);
				const b = position.get(cell.name);
				if (!a || !b) continue;
				const mid = (a.x + b.x) / 2;
				const d = `M${a.x + 6} ${a.y} C ${mid} ${a.y}, ${mid} ${b.y}, ${b.x - 6} ${b.y}`;
				edges.push({ d, key: `${dep}>${cell.name}` });
			}
		}
		return { W, H, position, edges };
	});

	const recomputed = $derived(new Set(report.order));
	const errorOf = (cell: Cell) =>
		cell.error
			? `${cell.error.message}${cell.error.span ? ` (col ${cell.error.span.start + 1})` : ''}`
			: '';
</script>

{#snippet number(name: string)}
	{@const spec = input(name)}
	<span
		class="scrub tabular"
		role="slider"
		tabindex="0"
		aria-label={name}
		aria-valuemin={spec.min}
		aria-valuemax={spec.max}
		aria-valuenow={Number(value(name))}
		aria-valuetext="{value(name)} {spec.unit}"
		use:scrub={spec}>{value(name)}</span
	>
	{spec.unit}
{/snippet}

{#snippet out(name: string, kind: 'ms' | 'kb' | 'text')}
	{#key pulse}
		<output
			class="computed tabular"
			class:fresh={recomputed.has(name)}
			class:error={!!sheet.cells.get(name)?.error}>{format(name, kind)}</output
		>
	{/key}
{/snippet}

<div class="docs">
	<article class="document" aria-label="A living document">
		<p class="label kicker">Living document · drag any blue number</p>
		<p class="prose">
			A page ships {@render number('scripts')} of JavaScript, {@render number('images')} of images
			and {@render number('fonts')} of web fonts — {@render out('weight', 'kb')} in all. Over a
			{@render number('bandwidth')} connection with {@render number('rtt')} round trips, connecting
			takes {@render out('handshake', 'ms')}, the bytes take {@render out('download', 'ms')}, and a
			mid-range phone spends {@render out('parse', 'ms')} compiling script.
		</p>
		<p class="prose">
			The largest paint lands near {@render out('lcp', 'ms')} — {@render out('verdict', 'text')}, by
			{@render out('headroom', 'ms')}.
		</p>
		<p class="note secondary">
			A deliberately small model, but every figure in it is computed, live, from the cells on the
			right. Change a formula and the prose follows.
		</p>
	</article>

	<aside class="source" aria-labelledby="source-title">
		<div class="panel-head">
			<h2 id="source-title" class="label">Source — {cells.length} cells</h2>
			<p class="label tabular">
				<!-- Always in ms: the label style uppercases, and an uppercased µ reads as M.
				     The unmeasured figure is as wide as a measured one, so the line never rewraps. -->
				{report.order.length} recomputed · {measured ? (report.micros / 1000).toFixed(2) : '-.--'} ms
			</p>
		</div>

		<ol class="cells" role="list">
			{#each cells as cell (cell.name)}
				<li class:fresh={recomputed.has(cell.name)} class:broken={!!cell.error}>
					<label for="cell-{cell.name}" class="name">{cell.name}</label>
					<input
						id="cell-{cell.name}"
						class="formula"
						value={cell.source}
						spellcheck="false"
						autocomplete="off"
						aria-invalid={!!cell.error}
						aria-describedby={cell.error ? `err-${cell.name}` : undefined}
						oninput={(event) => commit(cell.name, event.currentTarget.value)}
					/>
					{#if cell.error}
						<p class="error" id="err-{cell.name}">{errorOf(cell)}</p>
					{/if}
				</li>
			{/each}
		</ol>

		<form class="add" onsubmit={add}>
			<label for="new-cell" class="label">New cell</label>
			<div class="add-row">
				<input
					id="new-cell"
					class="formula"
					placeholder="total = weight * 2"
					bind:value={draft}
					spellcheck="false"
					autocomplete="off"
				/>
				<button type="submit" class="button button--quiet">Add</button>
			</div>
			{#if draftError}<p class="error" role="alert">{draftError}</p>{/if}
		</form>

		<figure class="graph">
			<figcaption class="label">
				Dependency graph · evaluation order {report.order.join(' → ') || '—'}
			</figcaption>
			<svg viewBox="0 0 {graph.W} {graph.H}" role="img" aria-label="Dependency graph of the cells">
				{#each graph.edges as edge (edge.key)}
					<path d={edge.d} class="edge" />
				{/each}
				{#each [...graph.position] as [name, p] (name)}
					<g class="node" class:fresh={recomputed.has(name)} class:broken={!!sheet.cells.get(name)?.error}>
						<circle cx={p.x} cy={p.y} r="4" />
						<text x={p.x + 8} y={p.y + 3}>{name}</text>
					</g>
				{/each}
			</svg>
		</figure>
	</aside>
</div>

<style>
	.docs {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 24rem;
		gap: var(--gutter);
		align-items: start;
	}

	.document {
		padding: clamp(1.5rem, 1rem + 2vw, 3rem);
		border-radius: var(--radius-l);
		background: var(--bg-raised);
	}

	.kicker {
		margin-bottom: var(--space-6);
		color: var(--accent);
	}

	.prose {
		max-width: 30em;
		font-size: clamp(1.25rem, 1.05rem + 0.8vw, 1.75rem);
		line-height: 1.5;
		letter-spacing: -0.018em;
	}

	.prose + .prose {
		margin-top: var(--space-5);
	}

	.note {
		max-width: 34em;
		margin-top: var(--space-7);
		padding-top: var(--space-4);
		border-top: var(--hairline) solid var(--line-strong);
		font-size: var(--text-small);
	}

	.scrub {
		padding: 0 0.12em;
		border-bottom: 1.5px dashed var(--accent);
		color: var(--accent);
		font-weight: 600;
		cursor: ew-resize;
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
	}

	.scrub:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
		border-radius: 2px;
	}

	.computed {
		font-weight: 600;
		border-radius: 3px;
	}

	.computed.fresh {
		animation: flash 900ms var(--ease-out);
	}

	.computed.error {
		color: var(--danger);
	}

	@keyframes flash {
		from {
			background: var(--accent-soft);
			box-shadow: 0 0 0 3px var(--accent-soft);
		}
	}

	/* Source panel ------------------------------------------------------------ */

	.source {
		border: var(--hairline) solid var(--line);
		border-radius: var(--radius-l);
	}

	.panel-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-5);
		border-bottom: var(--hairline) solid var(--line);
	}

	.cells li {
		display: grid;
		grid-template-columns: 5.25rem minmax(0, 1fr);
		align-items: center;
		gap: var(--space-2);
		padding: 2px var(--space-5);
		border-left: 2px solid transparent;
		transition: border-color var(--duration-3) var(--ease-out);
	}

	.cells li.fresh {
		border-left-color: var(--accent);
	}

	.name {
		overflow: hidden;
		color: var(--fg-2);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		text-overflow: ellipsis;
	}

	.formula {
		width: 100%;
		min-width: 0;
		padding: var(--space-1) var(--space-2);
		border: var(--hairline) solid transparent;
		border-radius: var(--radius-s);
		background: transparent;
		color: var(--fg);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
	}

	.formula:hover {
		border-color: var(--line);
	}

	.formula:focus {
		border-color: var(--line-control);
		background: var(--bg);
		outline: none;
	}

	.broken .formula {
		border-color: color-mix(in oklab, var(--danger) 50%, transparent);
	}

	.error {
		grid-column: 2;
		padding: 0 var(--space-2) var(--space-1);
		color: var(--danger);
		font-size: 0.75rem;
	}

	.add {
		padding: var(--space-4) var(--space-5);
		border-top: var(--hairline) solid var(--line);
	}

	.add-row {
		display: flex;
		gap: var(--space-2);
		margin-top: var(--space-2);
	}

	.add-row .formula {
		border-color: var(--line);
	}

	.add .error {
		padding: var(--space-2) 0 0;
	}

	.graph {
		padding: var(--space-4) var(--space-5);
		border-top: var(--hairline) solid var(--line);
	}

	.graph figcaption {
		margin-bottom: var(--space-3);
		overflow-wrap: anywhere;
	}

	.graph svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.edge {
		fill: none;
		stroke: var(--line-strong);
		stroke-width: 1;
	}

	.node circle {
		fill: var(--bg);
		stroke: var(--fg-3);
		stroke-width: 1.25;
		transition: fill var(--duration-3) var(--ease-out);
	}

	.node text {
		fill: var(--fg-2);
		font-family: var(--font-mono);
		font-size: 11px;
	}

	.node.fresh circle {
		fill: var(--accent);
		stroke: var(--accent);
	}

	.node.broken circle {
		stroke: var(--danger);
	}

	@media (max-width: 63.99rem) {
		.docs {
			grid-template-columns: 1fr;
		}
	}
</style>
