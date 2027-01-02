<!-- The sentences. Every number can be dragged: a blue one is an input, a black one an answer. -->
<script lang="ts">
	import { tick } from 'svelte';
	import type { Asking } from './asking.svelte';
	import type { Book } from './book.svelte';
	import { drag } from './drag';
	import { INPUTS, PARAGRAPHS, round, signed } from './page';
	import Threads from './Threads.svelte';

	let {
		book,
		asking,
		pulled,
		onword
	}: {
		book: Book;
		asking: Asking;
		/** An answer is being pulled by the lab itself. */
		pulled: boolean;
		/** A word was chosen, and its others are to be seen. */
		onword: (name: string) => void;
	} = $props();

	/** An answer changes by a hundredth for every 2 px, as it does for every arrow key. */
	const HUNDREDTH = 1.01;
	/** Least change that is worth a note under an input. */
	const NOTED = 5e-4;

	let sheet: HTMLElement;
	/** While a number is dragged, the words that begin a line. The lines stay as they are then. */
	let lines = $state.raw<ReadonlySet<string> | null>(null);
	let held = $state('');

	const recomputed = $derived(new Set(book.report.order));
	const moved = $derived(new Map(asking.moves.map((move) => [move.name, move.share])));

	function findLines() {
		const first = new Set<string>();
		let top = -Infinity;
		for (const word of sheet.querySelectorAll<HTMLElement>('.word')) {
			const at = word.getBoundingClientRect();
			if (at.top > top + at.height / 2) first.add(word.dataset.at!);
			top = at.top;
		}
		return first;
	}
	$effect(() => {
		if (pulled) lines = findLines();
		else if (!held) lines = null;
	});
	const grip = (name: string) => {
		lines = findLines();
		held = name;
		book.seal();
	};
	const letGo = () => {
		held = '';
		lines = null;
	};

	function input(name: string) {
		const { min, max, step } = INPUTS.find((input) => input.name === name)!;
		const now = () => Number(book.sheet.get(name)) || 0;
		const set = (v: number) => {
			const next = String(+Math.min(max, Math.max(min, v)).toFixed(2));
			if (next === String(now())) return;
			book.put({ [name]: next }, `set ${name}`);
			asking.restart();
		};
		let from = 0;
		return drag({
			start: () => {
				grip(name);
				from = now();
			},
			move: (px, fine) => set(from + Math.round(px / (fine ? 20 : 2)) * step),
			end: letGo,
			step: (by) => set(now() + by * step),
			limit: (side) => set(side ? max : min)
		});
	}

	function answer(name: string) {
		const now = () => Number(book.sheet.get(name)) || 1;
		const pull = (want: number) => {
			asking.choose(name);
			const [low, high] = asking.reaches.get(name)?.found ?? [want, want];
			asking.pull(Math.min(high, Math.max(low, round(want))));
		};
		let from = 0;
		return drag({
			start: () => {
				asking.choose(name);
				grip(name);
				from = now();
			},
			move: (px, fine) => pull(from * HUNDREDTH ** (px / (fine ? 20 : 2))),
			end: letGo,
			step: (by) => pull(now() * (1 + by / 100)),
			limit: (side) => {
				asking.choose(name);
				asking.pull(asking.reaches.get(name)?.found[side] ?? now());
			}
		});
	}

	async function choose(name: string) {
		asking.choose(name);
		await tick();
		onword(name);
	}

	/** Lets the text grow by a line but not shrink, so what is below it stays under the pointer. */
	function settle(node: HTMLElement) {
		let width = 0;
		const observer = new ResizeObserver(() => {
			if (node.clientWidth !== width) node.style.minHeight = '';
			width = node.clientWidth;
			// Not offsetHeight, which is rounded up, and would make the page a pixel longer.
			node.style.minHeight = `${node.getBoundingClientRect().height}px`;
		});
		observer.observe(node);
		return () => observer.disconnect();
	}
</script>

{#snippet number(name: string, tail: string)}
	{@const { min, max, unit } = INPUTS.find((input) => input.name === name)!}
	{@const share = moved.get(name) ?? 0}
	<span
		class="scrub tabular"
		class:held={held === name}
		role="slider"
		tabindex="0"
		aria-label={name}
		aria-valuemin={min}
		aria-valuemax={max}
		aria-valuenow={Number(book.value(name))}
		aria-valuetext="{book.value(name)} {unit}"
		data-cell={name}
		data-moved={Math.abs(share) < NOTED ? undefined : `${signed(share * 100, 0)}%`}
		{@attach input(name)}>{+Number(book.value(name)).toPrecision(3)}</span
	>&nbsp;{unit}{tail}
{/snippet}

{#snippet out(name: string, tail: string)}
	{@const reach = asking.reaches.get(name)}
	<!-- The flash runs under two names, so that a new one starts without a new element. -->
	<output
		class="computed tabular"
		class:fresh={recomputed.has(name) && book.version % 2 === 0}
		class:afresh={recomputed.has(name) && book.version % 2 === 1}
		class:error={!!book.cell(name)?.error}
		aria-live="off"
		>{#if reach}<span
				class="pull"
				class:asked={asking.name === name}
				class:held={held === name || (pulled && asking.name === name)}
				role="slider"
				tabindex="0"
				aria-label="Answer: {name}"
				aria-valuemin={+reach.found[0].toPrecision(6)}
				aria-valuemax={+reach.found[1].toPrecision(6)}
				aria-valuenow={Number(book.value(name))}
				aria-valuetext={book.says(name)}
				data-cell={name}
				{@attach answer(name)}>{book.says(name)}</span
			>{:else if asking.words.has(name)}<button
				type="button"
				class="pull says"
				class:asked={asking.name === name}
				aria-label="{book.says(name)}: ask for another"
				data-cell={name}
				onclick={() => choose(name)}>{book.says(name)}</button
			>{:else}{book.says(name)}{/if}</output
	>{tail}
{/snippet}

<div class="sheet" class:steady={lines} bind:this={sheet} {@attach settle}>
	<Threads {book} {asking} />
	{#each PARAGRAPHS as words, p (p)}
		<p class="prose">
			{#each words as { text, cell }, i (i)}
				{#if i && lines?.has(`${p} ${i}`)}<br />{/if}
				<span class="word" data-at="{p} {i}"
					>{#if !cell}{text}{:else if INPUTS.some((input) => input.name === cell)}{@render number(
							cell,
							text
						)}{:else}{@render out(cell, text)}{/if}</span
				>{' '}
			{/each}
		</p>
	{/each}
</div>

<style>
	.sheet {
		position: relative;
		isolation: isolate;
	}

	.prose {
		max-width: 30em;
		font-size: clamp(1.25rem, 1.05rem + 0.8vw, 1.75rem);
		line-height: 1.72;
		letter-spacing: -0.018em;
	}

	.prose + .prose {
		margin-top: var(--space-5);
	}

	/* While a number is dragged, no line takes a word from another, and nothing hops. */
	.steady .prose,
	.word {
		white-space: nowrap;
	}

	.scrub,
	.pull {
		display: inline-block;
		position: relative;
		border-bottom: 1.5px dashed var(--line-control);
		line-height: 1.15;
		cursor: ew-resize;
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
	}

	/* Above the line below, which a note under a number reaches into. */
	.scrub {
		z-index: 1;
		border-bottom-color: var(--accent);
		color: var(--accent);
		font-weight: 600;
	}

	/* By how much the question has moved it. */
	.scrub[data-moved]::after {
		content: attr(data-moved);
		position: absolute;
		top: calc(100% + 0.3em);
		left: 50%;
		translate: -50%;
		font-family: var(--font-mono);
		font-size: 0.6875rem;
		font-weight: 400;
		letter-spacing: 0;
		line-height: 1;
	}

	.computed {
		font-weight: 600;
		border-radius: 3px;
	}

	.pull:hover,
	.pull.asked {
		border-bottom-color: var(--fg);
	}

	.pull.asked {
		border-bottom-style: solid;
	}

	.held {
		background: var(--accent-soft);
		box-shadow: 0 0 0 4px var(--accent-soft);
		border-radius: 2px;
	}

	.says {
		padding: 0;
		background: none;
		border-width: 0 0 1.5px;
		font: inherit;
		line-height: 1.15;
		letter-spacing: inherit;
		color: inherit;
		cursor: pointer;
	}

	.scrub:focus-visible,
	.pull:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
		border-radius: 2px;
	}

	.computed.fresh {
		animation: flash 900ms var(--ease-out);
	}

	.computed.afresh {
		animation: flash-again 900ms var(--ease-out);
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

	@keyframes flash-again {
		from {
			background: var(--accent-soft);
			box-shadow: 0 0 0 3px var(--accent-soft);
		}
	}
</style>
