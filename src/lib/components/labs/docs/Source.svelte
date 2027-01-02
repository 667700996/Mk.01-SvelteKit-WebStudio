<!-- The formulas behind the document, each open to change, and a place for one more. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import type { Asking } from './asking.svelte';
	import type { Book } from './book.svelte';
	import Formula from './Formula.svelte';
	import Graph from './Graph.svelte';

	let { book, asking }: { book: Book; asking: Asking } = $props();

	// Timings are measured in this browser, never shown from the prerender.
	let measured = $state(false);
	onMount(() => {
		measured = true;
	});

	const recomputed = $derived(new Set(book.report.order));

	function write(name: string, source: string, tag: string) {
		book.put({ [name]: source }, tag);
		asking.restart();
	}

	// A new cell -------------------------------------------------------------------

	let draft = $state('');
	let mistake = $state('');
	const parts = $derived(/^\s*([A-Za-z_]\w*)\s*=(?!=)\s*([^]*)$/.exec(draft));
	/** The cell that is there already under the name that is being typed. */
	const taken = $derived(parts && book.cells.find((cell) => cell.name === parts[1]));
	const readers = $derived(taken ? book.readers(taken.name) : []);

	function add(event: SubmitEvent) {
		event.preventDefault();
		if (!parts?.[2].trim()) {
			mistake = 'Write it as name = formula, e.g. total = weight * 2';
			return;
		}
		mistake = '';
		book.seal();
		write(parts[1], parts[2].trim(), `add ${parts[1]}`);
		draft = '';
	}
</script>

<aside class="source" aria-labelledby="source-title">
	<div class="head">
		<h2 id="source-title" class="label">Source — {book.cells.length} cells</h2>
		<p class="label tabular">
			<!-- Always in ms: the label style uppercases, and an uppercased µ reads as M.
			     The unmeasured figure is as wide as a measured one, so the line never rewraps. -->
			{book.report.order.length} recomputed · {measured
				? (book.report.micros / 1000).toFixed(2)
				: '-.--'} ms
		</p>
	</div>

	<ol role="list">
		{#each book.cells as { name, source, error } (name)}
			<li class:fresh={recomputed.has(name)}>
				<label for="cell-{name}">{name}</label>
				<Formula
					id="cell-{name}"
					broken={!!error}
					note={error ? `err-${name}` : undefined}
					bind:value={() => source, (next) => write(name, next, `edit ${name}`)}
					onfocus={() => book.seal()}
				/>
				{#if error}
					<p class="error" id="err-{name}">
						{error.message}{error.span ? ` (col ${error.span.start + 1})` : ''}
					</p>
				{/if}
			</li>
		{/each}
	</ol>

	<form onsubmit={add}>
		<label for="new-cell" class="label">New cell</label>
		<div class="row">
			<Formula
				id="new-cell"
				placeholder="total = weight * 2"
				note="new-cell-note"
				bind:value={draft}
			/>
			<button type="submit" class="button button--quiet">{taken ? 'Replace' : 'Add'}</button>
		</div>
		<p id="new-cell-note" aria-live="polite">
			{#if taken}
				<strong>{taken.name}</strong> is there already. This replaces
				<code>{taken.source}</code>{readers.length
					? `, which ${readers.join(' and ')} ${readers.length > 1 ? 'read' : 'reads'}`
					: ''}. Undo brings it back.
			{/if}
		</p>
		{#if mistake}<p class="error" role="alert">{mistake}</p>{/if}
	</form>

	<Graph {book} {asking} />
</aside>

<style>
	.source {
		border: var(--hairline) solid var(--line);
		border-radius: var(--radius-l);
	}

	.head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-1) var(--space-3);
		padding: var(--space-3) var(--space-5);
		border-bottom: var(--hairline) solid var(--line);
	}

	li {
		display: grid;
		grid-template-columns: 5.25rem minmax(0, 1fr);
		gap: 0 var(--space-2);
		padding: 2px var(--space-5);
		border-left: 2px solid transparent;
		transition: border-color var(--duration-3) var(--ease-out);
	}

	li.fresh {
		border-left-color: var(--accent);
	}

	li label {
		padding-top: calc(var(--space-1) + var(--hairline));
		color: var(--fg-2);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		line-height: 1.5;
		overflow-wrap: anywhere;
	}

	.error {
		grid-column: 2;
		padding: 0 var(--space-2) var(--space-1);
		color: var(--danger);
		font-size: 0.75rem;
	}

	form {
		padding: var(--space-4) var(--space-5);
		border-top: var(--hairline) solid var(--line);
	}

	.row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: start;
		gap: var(--space-2);
		margin-top: var(--space-2);
	}

	.row :global(textarea) {
		padding-block: 0.65rem;
		border-color: var(--line-control);
	}

	.row :global(.field::after) {
		padding-block: 0.65rem;
	}

	#new-cell-note {
		color: var(--fg-2);
		font-size: 0.8125rem;
		line-height: 1.5;
		overflow-wrap: anywhere;
	}

	#new-cell-note:not(:empty) {
		margin-top: var(--space-2);
	}

	strong,
	code {
		color: var(--fg);
		font-family: var(--font-mono);
		font-weight: 500;
	}

	form .error {
		padding: var(--space-2) 0 0;
	}
</style>
