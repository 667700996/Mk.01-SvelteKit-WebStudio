<!--
	Quantum Docs — a document whose numbers are formulas, and which runs both ways: drag an input
	and the answers follow, drag an answer and the inputs move, by as little as will do.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { Asking } from '../docs/asking.svelte';
	import Ask from '../docs/Ask.svelte';
	import { Book } from '../docs/book.svelte';
	import Prose from '../docs/Prose.svelte';
	import { showPull } from '../docs/show';
	import Source from '../docs/Source.svelte';
	import { onVisitor } from '../grid/visitor';

	const book = new Book();
	const asking = new Asking(book);

	/** The lab pulls an answer by itself, until somebody takes over. */
	let pulled = $state(false);
	let stop = () => {};
	function rest() {
		stop();
		if (pulled) asking.putBack(null);
		pulled = false;
	}
	/** Starts once the document is in view. */
	function whenSeen(node: HTMLElement) {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const observer = new IntersectionObserver(
			([{ isIntersecting }]) => {
				if (!isIntersecting) return;
				observer.disconnect();
				stop = showPull(
					Number(book.sheet.get(asking.name)),
					(want) => {
						pulled = true;
						asking.pull(want, null);
					},
					rest
				);
			},
			{ threshold: 0.2 }
		);
		observer.observe(node);
		stop = () => observer.disconnect();
	}
	onMount(() => () => stop());

	function undo() {
		book.undo();
		asking.restart(true);
	}
	function reset() {
		book.reset();
		asking.reset();
	}

	/** A word in the text leads to the others that it could be. */
	const showWords = () =>
		document.querySelector<HTMLElement>('.words [aria-pressed="true"]')?.focus();
</script>

<div class="docs" {@attach onVisitor(rest)}>
	<article class="document" aria-label="A living document" {@attach whenSeen}>
		<div class="head">
			<p class="label kicker">Drag any number, even an answer</p>
			<div class="ways-back">
				<button type="button" onclick={undo} disabled={!book.canUndo}>Undo</button>
				<button type="button" onclick={reset} disabled={pulled || (!book.changed && asking.untouched)}
					>Reset</button
				>
			</div>
		</div>
		<Prose {book} {asking} {pulled} onword={showWords} />
		<Ask {book} {asking} quiet={pulled} />
	</article>

	<Source {book} {asking} />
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

	.head {
		display: flex;
		justify-content: space-between;
		align-items: start;
		gap: var(--space-4);
		margin-bottom: var(--space-5);
	}

	.kicker {
		padding-top: var(--space-2);
		color: var(--accent);
	}

	.ways-back {
		display: flex;
		flex: none;
		gap: var(--space-2);
	}

	.ways-back button {
		min-height: 1.75rem;
		padding: var(--space-1) var(--space-3);
		border: var(--hairline) solid var(--line-control);
		border-radius: 999px;
		background: none;
		color: var(--fg);
		font-size: 0.8125rem;
	}

	.ways-back button:hover:enabled {
		border-color: var(--fg);
	}

	.ways-back button:disabled {
		border-color: var(--line);
		color: var(--fg-3);
		cursor: default;
	}

	@media (max-width: 63.99rem) {
		.docs {
			grid-template-columns: 1fr;
		}
	}
</style>
