<!--
	Pieces: six posters of one word. None of them shows it, and in the file of each there is nothing but
	the cause. Press one, and it happens.
-->
<script lang="ts">
	import { onDestroy, onMount, tick } from 'svelte';
	import { createCrew, createDesk, type Crew, type Desk } from '$lib/engine/desk';
	import type { Kind } from '$lib/engine/commission/kinds';
	import { TROUBLE, type Piece } from '$lib/engine/commission/piece';
	import type { CommissionJob, CommissionNews, Outcome } from '$lib/engine/commission/work';
	import { blank, fitted, type Picture } from '$lib/engine/relay/picture';
	import Chip from '../controls/Chip.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import WordInput from '../controls/WordInput.svelte';
	import { openPrinter, type Printer } from '../relay/printer';
	import Sheet from '../relay/Sheet.svelte';
	import { onRepaint } from '../theme';
	import { followWord, giveWord, leaveWord } from '../word';
	import Poster from './Poster.svelte';
	import { drop, keep, shelf, type Kept } from './shelf';
	import { titles } from './titles';

	interface Made {
		piece: Piece;
		said: string;
		outcome: Outcome;
	}
	const numbers = ['', 'One cause', ...['Two', 'Three', 'Four', 'Five', 'Six'].map((n) => `${n} causes`)];
	const order: Kind[] = ['marbles', 'glass', 'machine', 'sound', 'life', 'solid'];

	let word = $state('LIGHT');
	const words = ['LIGHT', 'Hello', '2026', 'Quartz', 'WHY?'];
	let way = $state<'word' | 'drawing'>('word');
	let made = $state.raw<Partial<Record<Kind, Made | null>>>({});
	let busy = $state(false);
	let failed = $state(false);
	let theme = $state(0);
	let kept = $state.raw<Kept[]>([]);

	let printer = $state.raw<Printer | null>(null);
	let crew: Crew<CommissionJob> | null = null;
	let desk: Desk<CommissionJob> | null = null;

	let drawing = $state.raw<Picture>(blank());
	const drawn = $derived(drawing.ink.some((v) => v > 0));

	/** The word or the drawing that is being made, or was made last. */
	let given = $state('');
	let asked = 0;
	async function begin() {
		if (!printer) return;
		const mine = ++asked;
		const text = word.trim();
		const name = way === 'word' ? `“${text}”` : 'your drawing';
		if (way === 'word' && text) {
			const { typeReady } = await import('$lib/engine/word');
			await typeReady(document.body, text, 680);
			if (mine !== asked || !printer) return;
		}
		crew?.stop();
		made = {};
		busy = failed = false;
		given = '';
		if (way === 'word' ? !text : !drawn) return;
		given = name;
		busy = true;
		const readable = way === 'word' && printer.print.knows(text);
		const picture = way === 'word' ? printer.print.printed(text, printer.family) : fitted(drawing);
		crew?.start(
			order.map((kind) => ({
				type: 'make',
				kind,
				picture,
				sizes: readable ? printer!.sizes : []
			}))
		);
	}
	let timer = 0;
	const later = (delay: number) => {
		clearTimeout(timer);
		timer = window.setTimeout(begin, delay);
	};
	followWord((next) => {
		word = next;
		way = 'word';
		if (printer) later(0);
	});

	const hire = () =>
		new Worker(new URL('../../../engine/commission/commission.worker.ts', import.meta.url), {
			type: 'module'
		});
	const here = async () => (await import('$lib/engine/commission/work')).commission;

	onMount(() => {
		let gone = false;
		const stop = onRepaint(() => (theme += 1));
		shelf().then((all) => (kept = all));
		openPrinter().then(
			(tools) => {
				if (gone) return;
				crew = createCrew<CommissionJob, CommissionNews>(hire, here, {
					news(part, news) {
						if (news.type === 'piece') made = { ...made, [order[part]]: news };
					},
					nothing: (part) => (made = { ...made, [order[part]]: null }),
					done: () => (busy = false),
					failed() {
						busy = false;
						failed = true;
					}
				});
				desk = createDesk<CommissionJob, CommissionNews>(hire, here, {
					news(news) {
						if (news.type !== 'piece') return;
						opened = news;
						trouble = `${titles[news.piece.kind]} ${news.piece.name} is open. Press it, and it happens.`;
					},
					done: () => (opening = false),
					failed(reason) {
						opening = false;
						trouble =
							Object.values(TROUBLE).find((one) => reason.endsWith(one)) ??
							'This piece cannot be shown: what is in it is nothing that is made here.';
					}
				});
				printer = tools;
				begin();
			},
			() => (failed = true)
		);
		return () => {
			gone = true;
			stop();
		};
	});
	onDestroy(() => {
		clearTimeout(timer);
		clearTimeout(patience);
		leaveWord();
		crew?.stop();
		desk?.destroy();
	});

	// Opening -------------------------------------------------------------------

	let opened = $state.raw<Made | null>(null);
	let opening = $state(false);
	let trouble = $state('');
	let over = $state(false);
	let place = $state<HTMLElement>();
	/** The largest file that is looked at. */
	const LARGEST = 40e6;
	async function open(from: Blob | Uint8Array | undefined | null) {
		if (!from || !desk) return;
		[opened, trouble, opening] = [null, '', true];
		if (from instanceof Blob && from.size > LARGEST) {
			[trouble, opening] = ['This file is too large to be a piece.', false];
			return;
		}
		const bytes = from instanceof Blob ? new Uint8Array(await from.arrayBuffer()) : from;
		desk.start({ type: 'open', bytes, sizes: printer?.sizes ?? [] });
		clearTimeout(patience);
		patience = window.setTimeout(() => leave('This took too long. The piece was put down again.'), 60_000);
		place?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
	}
	let chooser = $state<HTMLInputElement>();
	/** Those that are made here open in seconds. */
	let patience = 0;
	function leave(why: string) {
		if (!opening) return;
		desk?.stop();
		[opening, trouble] = [false, why];
	}
	const carries = (event: DragEvent) => event.dataTransfer?.types.includes('Files');

	async function put({ piece, said }: Made) {
		const { name, kind, bytes } = piece;
		await keep({ name, kind, bytes, said, at: Date.now() }).catch(
			() => (trouble = 'This browser keeps nothing. Save the poster instead.')
		);
		kept = await shelf();
	}
	async function away(name: string) {
		await drop(name).catch(() => {});
		const at = kept.findIndex((one) => one.name === name);
		kept = await shelf();
		// What had the focus is gone. Next to it is the next one, or the title.
		await tick();
		const others = rack?.querySelectorAll<HTMLElement>('.kept');
		(others?.[Math.min(at, others.length - 1)] ?? rack)?.focus();
	}
	let rack = $state<HTMLElement>();
	const isKept = $derived((name: string) => kept.some((one) => one.name === name));

	const count = $derived(order.filter((kind) => made[kind] !== undefined).length);
	const status = $derived.by(() => {
		if (failed) return 'The makers stopped. Reload the page to try again.';
		if (!printer) return '';
		if (!given) return way === 'word' ? 'Type a word to be made.' : 'Draw something to be made.';
		if (busy) return `${count} of ${order.length} causes of ${given} found.`;
		const none = order.filter((kind) => !made[kind]);
		if (none.length === order.length) return `Nothing was found that causes ${given}.`;
		const without = none.length ? `, but no ${none.map((kind) => titles[kind].toLowerCase()).join(' and no ')}` : '';
		// Who can read is asked as well. The likeness alone may be of the wrong letters.
		const text = word.trim();
		const read = order.filter((kind) => made[kind]?.outcome.reading && printer!.same(made[kind]!.outcome.reading!.text, text)).length;
		const asked = order.some((kind) => made[kind]?.outcome.reading);
		const missed =
			asked && read < order.length - none.length ? ` ${read ? numbers[read].split(' ')[0] : 'None'} of them can be read.` : '';
		return `${numbers[order.length - none.length]} of ${given}${without}. Press a poster, and it happens.${missed}`;
	});
</script>

<svelte:window
	ondragover={(event) => {
		if (!carries(event)) return;
		event.preventDefault();
		over = true;
	}}
	ondragleave={(event) => event.relatedTarget === null && (over = false)}
	ondrop={(event) => {
		if (!carries(event)) return;
		event.preventDefault();
		over = false;
		open(event.dataTransfer?.files[0]);
	}}
	onpaste={(event) => {
		const file = event.clipboardData?.files[0];
		if (file) open(file);
	}}
/>

<section class="wrap" aria-label="Six posters">
	<div class="ask">
		<header>
			<p class="label">Mk.01 Labs — Pieces</p>
			<h1 class="h1">None of these says&nbsp;it.</h1>
			<p class="lead">
				Six posters of one word. What you see is what causes it. Press one, and the word comes about
				by the laws of that material.
			</p>
		</header>
		<div class="wish">
			<Segmented
				name="pieces-way"
				legend="What should happen?"
				options={[
					{ value: 'word', label: 'A word' },
					{ value: 'drawing', label: 'A drawing' }
				]}
				bind:value={
					() => way,
					(to) => {
						way = to;
						later(0);
					}
				}
			/>
			{#if way === 'word'}
				<label class="sr-only" for="pieces-word">Word</label>
				<WordInput
					id="pieces-word"
					value={word}
					maxlength={10}
					ontyped={(typed) => {
						word = typed;
						giveWord(typed, 250);
						later(400);
					}}
				/>
				<div class="words" role="group" aria-label="Suggestions">
					{#each words as one (one)}
						<Chip
							pressed={word.trim() === one}
							onclick={() => {
								word = one;
								giveWord(one, 0);
								later(0);
							}}>{one}</Chip
						>
					{/each}
				</div>
			{:else}
				<div class="pad">
					<Sheet
						picture={drawing}
						{theme}
						pen
						onwipe={(next) => {
							drawing = next;
							later(700);
						}}
					/>
				</div>
				<div class="words">
					<Chip
						pressed={false}
						onclick={() => {
							drawing = blank();
							later(0);
						}}>Clear</Chip
					>
				</div>
			{/if}
			<p class="tell" aria-live="polite">
				{status}<noscript>The posters need JavaScript.</noscript>
			</p>
		</div>
	</div>

	<ul role="list" class="wall">
		{#each order as kind (kind)}
			{@const one = made[kind]}
			<li>
				{#if one}
					<Poster
						{...one}
						{theme}
						shows={kind === order[0]}
						sizes={printer!.sizes}
						same={printer!.same}
						kept={isKept(one.piece.name)}
						onkeep={() => put(one)}
					/>
				{:else}
					<div class="empty">
						<p>
							{titles[kind]}{#if one === null}: found nothing that makes this{:else if busy}<span
									class="dot"
								></span>{/if}
						</p>
					</div>
				{/if}
			</li>
		{/each}
	</ul>
	<p class="note after">
		A poster is a PNG, and the cause is in it: the glass, the gas, the samples. What it is the cause
		of is written nowhere. Save one and give it away. Whoever opens it here can let it happen.
	</p>
</section>

<section class="wrap open" aria-labelledby="open-title" bind:this={place}>
	<div>
		<h2 id="open-title" class="h3">Open a piece</h2>
		<p class="note">
			It is checked first: one bit of the picture or of the cause that is not as it was, and it is
			refused. Then it can happen here, on this machine, from what is in the file.
		</p>
		<label class="zone" class:over>
			<input
				type="file"
				bind:this={chooser}
				accept="image/png"
				onchange={(event) => {
					open(event.currentTarget.files?.[0]);
					event.currentTarget.value = '';
				}}
			/>
			<span>{over ? 'Let go' : 'Choose a poster, or drop it anywhere on this page'}</span>
		</label>
		<p class="trouble" role="status">{opening ? 'Looking at what is in it.' : trouble}</p>
		{#if opening}
			<Chip pressed={false} onclick={() => {
					leave('Put down again.');
					chooser?.focus();
				}}>Cancel</Chip>
		{/if}
	</div>
	{#if opened}
		<Poster
			{...opened}
			{theme}
			sizes={printer?.sizes ?? []}
			same={printer!.same}
			kept={isKept(opened.piece.name)}
			onkeep={() => put(opened!)}
		/>
	{/if}
	<div class="shelf" bind:this={rack} tabindex="-1">
		<h3 class="h4">Your shelf</h3>
		{#if kept.length}
			<ul role="list">
				{#each kept as one (one.name)}
					<li>
						<button type="button" class="kept" onclick={() => open(one.bytes)}>
							{titles[one.kind]} <span>{one.name}</span>
						</button>
						<button
							type="button"
							class="away"
							aria-label="Take {titles[one.kind]} {one.name} off the shelf"
							onclick={() => away(one.name)}>×</button
						>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="note">Empty. What you keep stays in this browser and is sent nowhere.</p>
		{/if}
	</div>
</section>

<style>
	.ask {
		display: grid;
		grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		gap: var(--space-5) var(--space-8);
		align-items: end;
		padding-block: clamp(2.5rem, 1rem + 5vw, 5rem) var(--space-6);
	}

	h1 {
		margin-top: var(--space-3);
	}

	.lead {
		max-width: 32em;
		margin-top: var(--space-4);
	}

	.wish {
		display: grid;
		gap: var(--space-3);
	}

	.words {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
	}

	.pad {
		border: var(--hairline) solid var(--line-control);
		border-radius: var(--radius-m);
		overflow: hidden;
	}

	.tell {
		min-height: 2.8em;
		font-size: var(--text-small);
		font-weight: 520;
	}

	.note.after {
		margin-top: var(--space-7);
	}

	.shelf:focus {
		outline: none;
	}

	.note {
		margin-top: var(--space-3);
		max-width: 38em;
		color: var(--fg-2);
		font-size: var(--text-small);
	}

	.wall {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-7) var(--gutter);
	}

	/* As high as a poster with its text, so that nothing moves when it comes. */
	.wall > li {
		container-type: inline-size;
	}

	.empty {
		display: grid;
		place-items: center;
		aspect-ratio: 4 / 5;
		/* As much as a finished poster has to say, so that nothing moves when it comes. */
		margin-bottom: 11.5rem;
		border-radius: var(--radius-m);
		background: var(--bg-raised);
		color: var(--fg-3);
		font-size: var(--text-small);
		text-align: center;
	}

	.dot {
		display: inline-block;
		width: 7px;
		height: 7px;
		margin-left: var(--space-2);
		border-radius: 50%;
		background: var(--accent);
	}

	.open {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-7) var(--gutter);
		align-items: start;
		margin-block: var(--space-8) var(--space-9);
		padding-top: var(--space-6);
		border-top: var(--hairline) solid var(--fg);
	}

	.zone {
		position: relative;
		display: grid;
		place-items: center;
		min-height: 9rem;
		margin-top: var(--space-5);
		padding: var(--space-4);
		border: 1px dashed var(--line-control);
		border-radius: var(--radius-m);
		color: var(--fg-2);
		font-size: var(--text-small);
		text-align: center;
		cursor: pointer;
	}

	.zone:hover,
	.zone.over {
		border-color: var(--accent);
		color: var(--fg);
	}

	.zone:focus-within {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.zone input {
		position: absolute;
		inset: 0;
		width: 100%;
		opacity: 0;
		cursor: pointer;
	}

	.trouble {
		min-height: 1.5em;
		margin-top: var(--space-3);
		font-size: var(--text-small);
	}

	.shelf {
		grid-column: 3;
	}

	.shelf li {
		display: flex;
		align-items: center;
		border-bottom: var(--hairline) solid var(--line);
	}

	.kept {
		display: flex;
		flex: 1;
		justify-content: space-between;
		padding: var(--space-3) 0;
		border: 0;
		background: none;
		color: var(--fg);
		font-size: var(--text-small);
		text-align: left;
		cursor: pointer;
	}

	.kept span {
		color: var(--fg-2);
		font-family: var(--font-mono);
		font-size: 0.75rem;
	}

	.kept:hover {
		color: var(--accent);
	}

	.away {
		min-width: 2.75rem;
		min-height: 2.75rem;
		border: 0;
		background: none;
		color: var(--fg-2);
		font-size: 1rem;
		cursor: pointer;
	}

	@media (max-width: 63.99rem) {
		.ask {
			grid-template-columns: 1fr;
		}

		.wall,
		.open {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.shelf {
			grid-column: auto;
		}
	}

	@media (max-width: 39.99rem) {
		.wall,
		.open {
			grid-template-columns: 1fr;
		}
	}
</style>
