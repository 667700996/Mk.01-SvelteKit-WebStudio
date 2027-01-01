<!--
	One piece on the wall: a poster of a cause. Press it, and the cause happens. Damage it by degrees,
	and see how long what comes of it can still be made out.
-->
<script lang="ts">
	import { onDestroy, tick, untrack } from 'svelte';
	import { createDesk, type Desk } from '$lib/engine/desk';
	import { DEGREES, harms } from '$lib/engine/commission/harm';
	import type { Piece } from '$lib/engine/commission/piece';
	import type { CommissionJob, CommissionNews, Outcome } from '$lib/engine/commission/work';
	import { openTheatre, type Theatre } from '$lib/engine/commission/theatre/theatre';
	import type { Alphabet } from '$lib/engine/relay/reader';
	import { RATE } from '$lib/engine/audio/picture';
	import Range from '../controls/Range.svelte';
	import { inkOf, PRINT, saveEdition } from './edition';
	import { drawn, happens, titles } from './titles';

	let {
		piece,
		said,
		outcome,
		sizes,
		same,
		theme,
		kept = false,
		shows = false,
		onkeep
	}: {
		piece: Piece;
		said: string;
		outcome: Outcome;
		sizes: Alphabet[];
		/** Whether two readings are the same, as far as a reader can tell. */
		same: (a: string, b: string) => boolean;
		theme: number;
		kept?: boolean;
		/** The first time it is in view, it shows what it does. */
		shows?: boolean;
		onkeep?: () => void;
	} = $props();

	let canvas = $state<HTMLCanvasElement>();
	let wide = $state(0);
	/** Where the play is on its way to, and whether it is there. */
	let to = $state<0 | 1>(0);
	let there = $state(true);
	const act = $derived(!to ? 'still' : there ? 'happened' : 'happening');
	/** 0 is the piece as it is. */
	let degree = $state(0);
	let harmed = $state.raw<Outcome[] | null>(null);
	let testing = $state(false);
	let failed = $state(false);

	let theatre: Theatre | null = null;
	let printed: ((picture: ImageBitmap) => void) | null = null;
	$effect(() => {
		if (!canvas) return;
		theatre = openTheatre(
			canvas,
			() =>
				new Worker(new URL('../../../engine/commission/theatre/theatre.worker.ts', import.meta.url), {
					type: 'module'
				}),
			(report) => {
				if (report.type === 'came' && report.to === to) {
					there = true;
					turnBack();
				}
				if (report.type === 'print') printed?.(report.picture);
				if (report.type === 'failed') failed = true;
			}
		);
		return () => theatre?.close();
	});
	// Another cause in the same frame.
	$effect(() => {
		theatre?.order({ type: 'piece', piece });
		untrack(() => {
			desk?.stop();
			[harmed, testing, failed, degree, to, there] = [null, false, false, 0, 0, true];
		});
	});
	const size = () => {
		const dense = Math.min(2, devicePixelRatio || 1);
		const width = Math.round(wide * dense);
		return { width, height: Math.round(1.25 * width) };
	};
	let looked = false;
	$effect(() => {
		void theme;
		if (!wide || !canvas) return;
		// While somebody pulls at the window, the browser scales what is there.
		const timer = setTimeout(
			() => theatre?.order({ type: 'look', ink: inkOf(canvas!), ...size() }),
			looked ? 160 : 0
		);
		looked = true;
		return () => clearTimeout(timer);
	});

	const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
	function go(next: 0 | 1, jump = calm()) {
		[to, there] = [next, false];
		theatre?.order({ type: 'go', to: next, jump });
	}
	/** It happens once without being asked, and then is as it was, unless somebody lays a hand on it. */
	let alone = false;
	let wait = 0;
	function press() {
		alone = false;
		go(to ? 0 : 1);
	}
	function turnBack() {
		if (!alone || !to) return void (alone = false);
		wait = window.setTimeout(() => alone && press(), 900);
	}
	$effect(() => {
		if (!shows || !canvas || calm()) return;
		const watch = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				watch.disconnect();
				if (untrack(() => to)) return;
				alone = true;
				go(1);
			},
			{ threshold: 0.35 }
		);
		watch.observe(canvas);
		return () => watch.disconnect();
	});

	let desk: Desk<CommissionJob> | null = null;
	let slider = $state<HTMLElement>();
	async function test() {
		if (harmed) return;
		alone = false;
		[testing, harmed, failed] = [true, [], false];
		if (!to) go(1);
		desk ??= createDesk<CommissionJob, CommissionNews>(
			() =>
				new Worker(new URL('../../../engine/commission/commission.worker.ts', import.meta.url), {
					type: 'module'
				}),
			async () => (await import('$lib/engine/commission/work')).commission,
			{
				news(news) {
					if (news.type === 'harmed') harmed = [...(harmed ?? []), news.outcome];
				},
				done: () => (testing = false),
				failed: () => ([failed, testing] = [true, false])
			}
		);
		desk.start({ type: 'test', bytes: piece.bytes, sizes });
		// The button that was pressed is gone.
		await tick();
		slider?.querySelector('input')?.focus();
	}
	function harm(next: number) {
		if (next === degree) return;
		alone = false;
		degree = next;
		theatre?.order({ type: 'harm', degree });
		// Whoever damages it wants to see what comes of it now.
		go(1, true);
	}
	onDestroy(() => {
		clearTimeout(wait);
		desk?.destroy();
		if (playing) speaker?.close();
	});

	/** Null while it is still being read. */
	const now = $derived(degree ? (harmed?.[degree - 1] ?? null) : outcome);
	const percent = (v: number) => `${Math.round(100 * v)}%`;
	const reads = $derived(now?.reading && `Reads “${now.reading.text || 'nothing'}”`);
	const legible = $derived(
		(one: Outcome) =>
			!!one.reading?.text && !!outcome.reading?.text && same(one.reading.text, outcome.reading.text)
	);
	const verdict = $derived.by(() => {
		if (failed) return 'It stopped. Reload the page to try again.';
		if (act === 'still') return '';
		if (act === 'happening') return happens[piece.kind];
		if (!degree)
			return [reads, outcome.like !== null && `${percent(outcome.like)} like what was asked for`]
				.filter(Boolean)
				.join(', ');
		const harm = harms[piece.kind].say(harms[piece.kind].degrees[degree - 1]);
		if (!now) return `${harm}.`;
		return `${harm}. ${reads ? `${reads}, ` : ''}${percent(now.like ?? 0)} like what it was`;
	});
	/** How much of it there may be, by the reader. */
	const breaks = $derived.by(() => {
		if (!harmed || harmed.length < DEGREES || !outcome.reading?.text) return '';
		const last = harmed.findLastIndex(legible) + 1;
		if (last === DEGREES) return 'It can be read through all of it.';
		if (!last) return 'The least damage there is, and it cannot be read.';
		return harmed.slice(0, last).every(legible)
			? `It can be read up to degree ${last}.`
			: `It can be read up to degree ${last}, though not at every one before.`;
	});
	let saving = $state(false);
	async function download() {
		if (saving || !canvas) return;
		saving = true;
		const picture = new Promise<ImageBitmap>((done) => (printed = done));
		theatre?.order({ type: 'print', ink: inkOf(canvas), ...PRINT });
		await saveEdition(piece, said, await picture, canvas).catch(() => (failed = true));
		saving = false;
	}
	let playing = $state(false);
	let speaker: AudioContext | null = null;
	/** The samples as they are, and only when somebody asks for it. */
	function listen() {
		if (piece.kind !== 'sound') return;
		if (playing) return void speaker?.close();
		const samples = piece.cause;
		speaker = new AudioContext();
		const buffer = speaker.createBuffer(1, samples.length, RATE);
		const loudest = samples.reduce((most, v) => Math.max(most, Math.abs(v)), 1e-9);
		buffer.copyToChannel(Float32Array.from(samples, (v) => (0.35 * v) / loudest), 0);
		const source = speaker.createBufferSource();
		source.buffer = buffer;
		source.connect(speaker.destination);
		const mine = speaker;
		source.onended = () => mine.state !== 'closed' && mine.close();
		mine.onstatechange = () => mine.state === 'closed' && mine === speaker && (playing = false);
		playing = true;
		source.start();
	}
	const id = $props.id();
</script>

<article>
<figure>
	<button
		type="button"
		class="plate"
		aria-pressed={act !== 'still'}
		aria-label="{titles[piece.kind]}: let it happen"
		bind:clientWidth={wide}
		onclick={press}
	>
		<canvas bind:this={canvas} aria-hidden="true"></canvas>
	</button>
	<figcaption>
		<h3 class="h4">{titles[piece.kind]} <span class="name">{piece.name}</span></h3>
		<p class="said">{said}. {drawn[piece.kind]}.</p>
		<p class="verdict" aria-live="polite">{verdict}</p>
	</figcaption>
</figure>
	<div class="row">
		<button type="button" class="small" aria-disabled={saving} onclick={download}
			>Save poster<span class="sr-only"> of {titles[piece.kind]}</span></button
		>
		{#if onkeep}
			<button type="button" class="small" aria-disabled={kept} onclick={() => !kept && onkeep()}
				>{kept ? 'On the shelf' : 'Keep'}<span class="sr-only"> {titles[piece.kind]}</span></button
			>
		{/if}
		{#if piece.kind === 'sound'}
			<button type="button" class="small" onclick={listen}
				>{playing ? 'Stop' : 'Listen'}<span class="sr-only"> {titles[piece.kind]}</span></button
			>
		{/if}
		{#if !harmed}
			<button type="button" class="small" onclick={test}
				>Damage<span class="sr-only"> {titles[piece.kind]}</span></button
			>
		{/if}
	</div>
	{#if harmed}
		<div class="harm" bind:this={slider}>
			<div class="bars" aria-hidden="true">
				{#each { length: DEGREES }, i (i)}
					<span
						class:lost={harmed[i] && !legible(harmed[i])}
						class:on={degree === i + 1}
						style:--like={harmed[i]?.like ?? 0}
					></span>
				{/each}
			</div>
			<Range
				id="{id}-damage"
				label="Damage"
				bind:value={() => degree, harm}
				min={0}
				max={DEGREES}
				step={1}
				format={(v) => (v ? `Degree ${v}` : 'None')}
			/>
			<p class="said">
				{testing ? `Degree ${Math.min(harmed.length + 1, DEGREES)} of ${DEGREES}` : breaks}
			</p>
		</div>
	{/if}
</article>

<style>
	article,
	figure {
		min-width: 0;
	}

	.plate {
		position: relative;
		display: block;
		width: 100%;
		aspect-ratio: 4 / 5;
		padding: 0;
		overflow: hidden;
		border: 0;
		border-radius: var(--radius-m);
		background: var(--bg-raised);
		cursor: pointer;
	}

	.plate canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		transition:
			opacity var(--duration-4) var(--ease-out),
			transform var(--duration-4) var(--ease-out);
	}

	.plate:hover canvas {
		transform: scale(1.012);
	}

	.plate:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}

	/* With the buttons, as much as `Pieces` keeps free below a poster that is not there yet. */
	figcaption {
		min-height: 7.75rem;
		margin-top: var(--space-4);
	}

	h3 {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
	}

	.name {
		color: var(--fg-3);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 400;
		letter-spacing: 0;
	}

	.said {
		min-height: 3em;
		margin-top: var(--space-1);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.verdict {
		min-height: 2.8em;
		margin-top: var(--space-2);
		font-size: var(--text-small);
		font-weight: 520;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		margin-top: var(--space-2);
	}

	.small {
		min-height: 2.25rem;
		padding: 2px var(--space-3);
		border: var(--hairline) solid var(--line-strong);
		border-radius: 999px;
		background: none;
		color: var(--fg);
		font-size: 0.8125rem;
	}

	.small:hover {
		border-color: var(--fg);
	}

	.small[aria-disabled='true'] {
		border-color: var(--line);
		color: var(--fg-3);
	}

	.harm {
		--thumb: 1rem;
		display: grid;
		gap: var(--space-2);
		margin-top: var(--space-4);
	}

	.bars {
		display: grid;
		grid-template-columns: repeat(8, 1fr);
		gap: 3px;
		align-items: end;
		height: 2.75rem;
		/* Each stands over the place where the thumb rests for it, and the last ends with the row. */
		margin-left: calc(var(--thumb) / 2 + (100% - var(--thumb) / 2) / 17);
	}

	.harm :global(.control) {
		width: calc((1600% + 9 * var(--thumb)) / 17);
	}

	.bars span {
		height: calc(2px + (100% - 2px) * var(--like));
		border-radius: 1px;
		border-top: 2px solid transparent;
		background: var(--accent);
		transition: height var(--duration-3) var(--ease-out);
	}

	.bars .lost {
		background: var(--line-strong);
	}

	.bars .on {
		box-shadow: 0 0 0 2px var(--fg);
	}

	@media (forced-colors: active) {
		.bars .on {
			outline: 3px solid Highlight;
			outline-offset: 1px;
		}
	}

	.harm .said {
		min-height: 1.5em;
	}
</style>
