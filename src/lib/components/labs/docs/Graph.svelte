<!-- What reads what, drawn from the formulas as they are. A halo is as large as the answer leans. -->
<script lang="ts">
	import type { Asking } from './asking.svelte';
	import type { Book } from './book.svelte';

	let { book, asking }: { book: Book; asking: Asking } = $props();

	/** As wide as the panel that it stands in, so that its words are as large as they say. */
	const WIDTH = 344;
	/** Room for a cell and its name in a column. */
	const ROW = 34;
	/** From the middle of a cell to where its threads end. */
	const RIM = 6;
	/** A halo: how small it starts, and how much larger it is where all hangs on one cell. */
	const [HALO, LEAN] = [4, 14];

	const graph = $derived.by(() => {
		void book.version;
		const columns = new Map<number, string[]>();
		for (const [name, depth] of book.sheet.layers())
			columns.set(depth, [...(columns.get(depth) ?? []), name]);
		const last = Math.max(1, ...columns.keys());
		const height = Math.max(140, 20 + ROW * Math.max(...[...columns.values()].map((c) => c.length)));
		const position = new Map<string, { x: number; y: number; anchor: 'start' | 'middle' | 'end' }>();
		for (const [depth, names] of columns)
			names.forEach((name, i) =>
				position.set(name, {
					x: RIM + (depth / last) * (WIDTH - 2 * RIM),
					y: ((i + 0.5) * height) / names.length + 5,
					// The names stand above their cells, and keep inside the picture.
					anchor: depth === 0 ? 'start' : depth === last ? 'end' : 'middle'
				})
			);
		// From what is read to what reads it, level at both ends.
		const edges = book.cells.flatMap((cell) =>
			cell.deps.flatMap((dep) => {
				const [a, b] = [position.get(dep), position.get(cell.name)];
				if (!a || !b) return [];
				const mid = (a.x + b.x) / 2;
				const d = `M${a.x + RIM} ${a.y} C ${mid} ${a.y}, ${mid} ${b.y}, ${b.x - RIM} ${b.y}`;
				return [{ d, from: dep, to: cell.name }];
			})
		);
		return { height, position, edges };
	});
	const recomputed = $derived(new Set(book.report.order));
	const lean = (name: string) => Math.abs(asking.leans.get(name)?.share ?? 0);
</script>

<figure>
	<figcaption class="label">
		Dependency graph · evaluation order {book.report.order.join(' → ') || '—'}
	</figcaption>
	<svg
		viewBox="0 0 {WIDTH} {graph.height}"
		role="img"
		aria-label="Dependency graph of the cells"
	>
		{#each graph.edges as { d, from, to } (`${from} ${to}`)}
			<path {d} class="edge" class:leans={lean(from) > 0 && lean(to) > 0} />
		{/each}
		{#each graph.position as [name, { x, y, anchor }] (name)}
			<g
				class="node"
				class:fresh={recomputed.has(name)}
				class:broken={!!book.cell(name)?.error}
			>
				{#if lean(name)}
					<circle class="halo" cx={x} cy={y} r={HALO + LEAN * Math.sqrt(Math.min(1, lean(name)))} />
				{/if}
				<circle cx={x} cy={y} r="4" />
				<text
					x={x + (anchor === 'start' ? -4 : anchor === 'end' ? 4 : 0)}
					y={y - 9}
					text-anchor={anchor}>{name}</text
				>
			</g>
		{/each}
	</svg>
</figure>

<style>
	figure {
		padding: var(--space-4) var(--space-5);
		border-top: var(--hairline) solid var(--line);
	}

	figcaption {
		margin-bottom: var(--space-3);
		overflow-wrap: anywhere;
	}

	svg {
		display: block;
		width: 100%;
		max-width: 32rem;
		height: auto;
		overflow: visible;
	}

	.edge {
		fill: none;
		stroke: var(--line-strong);
		stroke-width: 1;
	}

	.edge.leans {
		stroke: var(--accent);
	}

	.node .halo {
		fill: var(--accent-soft);
		stroke: none;
	}

	.node circle {
		fill: var(--bg);
		stroke: var(--fg-3);
		stroke-width: 1.25;
		transition: fill var(--duration-3) var(--ease-out);
	}

	.node text {
		fill: var(--fg-2);
		stroke: var(--bg);
		stroke-width: 3px;
		paint-order: stroke;
		font-family: var(--font-mono);
		font-size: 11px;
	}

	.node.fresh circle:not(.halo) {
		fill: var(--accent);
		stroke: var(--accent);
	}

	.node.broken circle {
		stroke: var(--danger);
	}
</style>
