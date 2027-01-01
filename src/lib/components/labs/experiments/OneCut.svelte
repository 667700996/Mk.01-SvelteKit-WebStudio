<!--
	One Cut — a sheet of paper, folded flat, and a single straight cut.

	Type a word, or pull the corners of an outline. The page finds folds that bring
	every edge of it onto one line, and an order of layers in which no paper goes
	through paper. Then it folds, cuts once, and what was asked for falls out.
-->
<script lang="ts">
	import { mountScene } from '$lib/engine/gl';
	import { FOLDED, OPEN, CUT } from '$lib/engine/fold/act';
	import {
		createFoldScene,
		type FoldParams,
		type FoldScene,
		type FoldStatus,
		OWN,
		TURN
	} from '$lib/engine/fold/scene';
	import type { Point } from '$lib/engine/ground/planar';
	import { follow, say } from '../address';
	import Chip from '../controls/Chip.svelte';
	import Handles from '../controls/Handles.svelte';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import WordField from '../controls/WordField.svelte';
	import { putDown } from '../made.svelte';
	import { save } from '../save';
	import { Stage } from '../stage.svelte';
	import { forgetWord, lastWord } from '../word';

	/** Outlines to begin with, on a sheet of 24 by 24. The paper that falls out is on the left of its edges. */
	const outlines: Record<string, Point[]> = {
		Star: [
			[12, 21.5],
			[9.5, 14.5],
			[2.5, 14.5],
			[8, 10],
			[6, 3],
			[12, 7],
			[18, 3],
			[16, 10],
			[21.5, 14.5],
			[14.5, 14.5]
		],
		Fish: [
			[2.5, 12],
			[7.5, 7],
			[13.5, 7],
			[17, 10],
			[21.5, 6],
			[21.5, 18],
			[17, 14],
			[13.5, 17],
			[7.5, 17]
		],
		House: [
			[4, 4],
			[10, 4],
			[10, 10],
			[14, 10],
			[14, 4],
			[20, 4],
			[20, 13],
			[12, 21],
			[4, 13]
		],
		Bolt: [
			[8, 2.5],
			[17.5, 13],
			[13, 13],
			[17, 21.5],
			[6.5, 11],
			[11, 11]
		]
	};
	const HOW = {
		read: 'The order of the layers was read off the sheet',
		solved: 'A solver found the order of the layers',
		packed:
			'The usual folds came to nothing here, so the sheet was packed with disks that touch, and folded between them'
	};
	const FEWEST = 3;
	const MOST = 14;

	const defaults = { word: 'LIGHT', time: 0, turn: 0 };
	const words = ['LIGHT', 'PAPER', 'FOLD', 'STAR', '빛', '나무'];
	let params = $state<FoldParams>({ ...defaults, own: null });
	let status = $state<FoldStatus | null>(null);
	let time = $state(0);
	let turn = $state(0);
	/** The corner that was last touched. */
	let latest = $state(0);

	const lab = new Stage<FoldScene>({
		// Not at once: the address may have another word.
		start: () => later(),
		lost: () => {
			// What was running begins from the start, as the search does.
			if (status?.running) time = params.time = 0;
			if (status) status = { ...status, running: false };
		}
	});
	const run = lab.mount(mountScene, (canvas) =>
		createFoldScene(canvas, params, {
			onStatus: (s) => (status = s),
			onStats: (f) => (lab.fps = f),
			onTime: () => ([time, turn] = [params.time, params.turn])
		})
	);

	// Debounced: every new word is a new search.
	const later = (delay = 0) => lab.later(() => lab.scene?.make(), delay);
	/** Whether the sheet is where somebody put it, and not where it went by itself. */
	let placed = $state(false);
	function at(next: number, byHand = false) {
		placed = byHand;
		// Whatever plays is over, even if its time has not begun yet.
		lab.scene?.pause();
		time = params.time = next;
		lab.scene?.wake();
	}
	function take(word: string, delay: number) {
		if (params.own) say({ outline: undefined });
		Object.assign(params, { word, own: null });
		at(0);
		later(delay);
	}
	/** An outline for the address, as in 4_4-20_4-12_21.5, or nothing if it is the one that a visitor begins with. */
	const written = (outline: Point[]) =>
		JSON.stringify(outline) === JSON.stringify(outlines.Star)
			? ''
			: outline.map((point) => point.join('_')).join('-');
	/** The outline that an address holds, or the first one if it holds none that can be drawn. */
	function readFrom(said: string): Point[] {
		const points = said.split('-').map((point) => point.split('_').map(Number));
		const good = points.every((point) => point.length === 2 && point.every((v) => held(v) === v));
		return good && points.length >= FEWEST && points.length <= MOST
			? (points as [number, number][])
			: outlines.Star;
	}
	function draw(outline: Point[]) {
		params.own = outline;
		say({ outline: written(outline) });
		at(0);
		later();
	}
	function open(own: boolean) {
		if (own === !!params.own) return;
		say({ outline: undefined, word: own ? undefined : lastWord() || undefined });
		if (own) draw(outlines.Star);
		else take(params.word, 0);
	}
	// A link can hold an outline: /labs/one-cut#outline or /labs/one-cut#outline=4_4-20_4-12_21.5
	follow((said, first) => {
		if (said.outline !== undefined) {
			const outline = readFrom(said.outline);
			if (JSON.stringify(outline) !== JSON.stringify(params.own)) draw(outline);
		} else if (!first && params.own) open(false);
	});

	// The corners -------------------------------------------------------------------

	const held = (v: number) => Math.min(OWN - 1, Math.max(1, Math.round(v * 2) / 2));
	function move(corner: number, [x, y]: Point) {
		const to: Point = [held(x), held(y)];
		const own = params.own!;
		if (own[corner][0] === to[0] && own[corner][1] === to[1]) return;
		params.own = own.map((point, i) => (i === corner ? to : point));
		say({ outline: written(params.own) });
		later();
	}
	function add() {
		const own = params.own!;
		if (own.length >= MOST) return;
		const lengths = own.map(([x, y], i) => {
			const [u, v] = own[(i + 1) % own.length];
			return Math.hypot(u - x, v - y);
		});
		const longest = lengths.indexOf(Math.max(...lengths));
		const [[x, y], [u, v]] = [own[longest], own[(longest + 1) % own.length]];
		// Off the edge a little, to the outside, or there would be no corner.
		const [dx, dy] = [(v - y) / lengths[longest], (x - u) / lengths[longest]];
		const middle: Point = [held((x + u) / 2 + 1.5 * dx), held((y + v) / 2 + 1.5 * dy)];
		latest = longest + 1;
		draw([...own.slice(0, latest), middle, ...own.slice(latest)]);
	}
	function remove(corner: number) {
		const own = params.own!;
		if (own.length <= FEWEST) return;
		latest = Math.max(0, Math.min(corner, own.length - 2));
		draw(own.filter((_, i) => i !== corner));
	}
	let sized = $state(0);
	/** Where the corners are on the screen. The scene knows, as soon as it shows a sheet. */
	const places = $derived.by(() => {
		void [sized, turn, status];
		if (!params.own || time) return [];
		return params.own.map((corner) => lab.scene?.project(corner) ?? null);
	});

	// What there is to say --------------------------------------------------------------

	const phase = $derived(status?.phase);
	const facts = $derived(status?.facts);
	const ready = $derived(phase === 'ready' && !lab.paused);
	const percent = (part: number) => `${Math.round(100 * part)} %`;
	const given = (part: number) => `${(100 * part).toFixed(1)} %`;
	const timed = (t: number) => {
		if (!t) return 'flat';
		if (t < FOLDED) return `${percent(t)} folded`;
		if (t === FOLDED) return 'folded';
		if (t < CUT) return 'cutting';
		if (t === CUT) return 'cut';
		return t < OPEN ? `${percent(t - CUT)} open` : 'open';
	};
	const many = (v: number, one: string) => `${v.toLocaleString('en')} ${one}${v === 1 ? '' : 's'}`;
	const readout = $derived.by(() => {
		if (!status || phase === 'blank') return 'One cut / none';
		if (phase === 'tight') return 'Too tight';
		if (phase === 'none' || phase === 'failed') return 'No folds found';
		if (phase === 'looking') return 'Looking for folds';
		return `${many(facts!.mountains + facts!.valleys, 'crease')} / ${timed(time)}`;
	});
	const named = $derived(params.own ? 'the outline' : `“${status?.word}”`);
	const exact = $derived(!!facts && facts.strays + facts.missing < 1e-6);
	const spoken = $derived.by(() => {
		if (lab.unsupported || !status) return '';
		if (phase === 'blank') return 'Type a word to cut it out.';
		if (phase === 'tight') return 'Two edges cross, or nearly touch.';
		if (phase === 'looking') return `Looking for folds for ${named}.`;
		if (phase === 'none' || phase === 'failed') return `No folds were found for ${named}.`;
		if (phase === 'moving') return '';
		return `${many(facts!.facets, 'facet')} fold flat. One straight cut through ${many(facts!.layers, 'layer')} frees ${named}${exact ? ', with nothing left of it uncut' : ''}.`;
	});
	$effect(() => {
		if (phase === 'ready' && !params.own && exact)
			putDown(
				'Paper',
				status!.word,
				`One straight cut through ${many(facts!.layers, 'layer')} frees every edge of it`
			);
	});
	const changed = $derived(
		!!params.own || params.word !== defaults.word || placed || turn !== defaults.turn
	);
</script>

<Instrument
	label="A sheet of paper that is folded flat and cut once"
	hudLeft={readout}
	hudRight={lab.fps ? `${lab.fps} fps` : '-- fps'}
	unsupported={lab.unsupported}
	paused={lab.paused}
	onreset={() => {
		forgetWord();
		say({ outline: undefined });
		Object.assign(params, defaults, { own: null });
		[turn, latest] = [0, 0];
		at(0);
		later();
	}}
	resetDisabled={!changed}
>
	{#snippet stage()}
		<canvas {@attach run} aria-hidden="true"></canvas>
		{#if params.own}
			{@const own = params.own}
			<Handles
				{places}
				bind:latest
				describedby="oc-corners"
				name={(i) => `Corner ${i + 1} of ${own.length}, ${own[i][0]} across and ${own[i][1]} up`}
				onpull={(i, to) => {
					const spot = lab.scene?.spot(to);
					if (spot) move(i, spot);
				}}
				onstep={(i, [x, y], far) => move(i, [own[i][0] + (far ? 2 : 0.5) * x, own[i][1] + (far ? 2 : 0.5) * y])}
				ondelete={remove}
				onsize={() => (sized += 1)}
			/>
		{/if}
		<p class="sr-only" aria-live="polite">{spoken}</p>
	{/snippet}

	{#snippet controls()}
		<Segmented
			name="oc-what"
			legend="To be cut out"
			options={[
				{ value: 'word', label: 'A word' },
				{ value: 'outline', label: 'An outline' }
			]}
			bind:value={() => (params.own ? 'outline' : 'word'), (what) => open(what === 'outline')}
		/>
		{#if params.own}
			<div>
				<p class="field-label">Outline</p>
				<div class="outlines" role="group" aria-label="Outlines to begin with">
					{#each Object.entries(outlines) as [name, outline] (name)}
						<Chip
							pressed={JSON.stringify(params.own) === JSON.stringify(outline)}
							onclick={() => {
								latest = 0;
								draw(outline);
							}}>{name}</Chip
						>
					{/each}
				</div>
				<div class="actions">
					<button
						type="button"
						class="button button--quiet"
						onclick={add}
						aria-disabled={params.own.length >= MOST}>Add a corner</button
					>
					<button
						type="button"
						class="button button--quiet"
						onclick={() => remove(latest)}
						aria-disabled={params.own.length <= FEWEST}>Remove one</button
					>
				</div>
				<p class="note" id="oc-corners">
					{#if time}
						The corners can be moved while the sheet lies flat.
					{:else}
						Pull a corner, or move it with the arrow keys, and the folds follow. Delete takes it away.
					{/if}
				</p>
			</div>
		{:else}
			<WordField id="oc-word" medium="Paper" value={params.word} {words} onword={take}>
				Every edge of every letter has to come to lie on one line, all at once. Letters are drawn with a
				pen of one width. Other signs are traced, and a picture leaves no more than its silhouette.
			</WordField>
		{/if}
		<div>
			<Range
				id="oc-time"
				label="The sheet is"
				bind:value={() => (ready ? time : 0), (next) => at(next, true)}
				min={0}
				max={OPEN}
				step={0.01}
				format={timed}
				disabled={!ready}
			/>
			<div class="actions">
				<button
					type="button"
					class="button button--quiet"
					onclick={() => (status?.running ? lab.scene?.pause : lab.scene?.play)?.()}
					aria-disabled={!ready}>{status?.running ? 'Pause' : 'Fold and cut'}</button
				>
				<button
					type="button"
					class="button button--quiet"
					onclick={() => {
						const drawing = lab.scene?.drawing();
						if (drawing) save(drawing, 'image/svg+xml', `${status!.word || 'outline'}-one-cut.svg`);
					}}
					aria-disabled={!facts}>Save the folds</button
				>
			</div>
			<p class="note" style:--lines={10}>
				{#if lab.paused}
					The browser took the picture away. When it comes back, the search begins again.
				{:else if !status || phase === 'blank'}
					Type a word, and the page looks for its folds.
				{:else if phase === 'tight'}
					Two edges cross, or come nearer than 0.8 units to each other or to the rim. They are marked. The
					page leaves folds that would be so close alone.
				{:else if phase === 'looking'}
					These lines bring every edge onto one line, if they are folded. Which of the plumb lines have to
					be, so that it lies flat? {many(status.roots, 'way')} tried so far{status.conflicts
						? `, with ${many(status.conflicts, 'dead end')}`
						: ''}.
				{:else if phase === 'none' || phase === 'failed'}
					{#if params.own}
						No folds were found for this outline.
					{:else}
						By a theorem there are folds for every word, but the page has found none for this one. On the
						sheets that it tried, the folds never end, or paper would have to go through paper. Of fifty
						common nouns it folds all in English and 47 in Korean. Longer words fail more often.
					{/if}
				{:else if facts}
					The knife goes {facts.cut.toFixed(1)} units, straight, through up to {many(facts.layers, 'layer')}.
					Unfolded, that is {facts.way.toFixed(1)} units of outline{exact
						? ', and all of it'
						: ''}. {HOW[facts.how]}. A second program took the
					folded sheet apart into {many(facts.strips, 'strip')}, and in none of them does paper go through
					paper. {#if phase === 'moving'}
						Now for the way there: {percent(status.share)}.
					{:else}
						The way there is only a drawing. The paper gives by {given(status.stretch.whole)} on the whole and
						by {given(status.stretch.most)} where it gives most, and it may pass through itself.
					{/if}
				{/if}
			</p>
		</div>
		<Range
			id="oc-turn"
			label="Seen from the side"
			bind:value={
				() => Math.round(turn),
				(to) => {
					turn = params.turn = to;
					lab.scene?.wake();
				}
			}
			min={-TURN}
			max={TURN}
			step={1}
			format={(v) => `${v < 0 ? '−' : ''}${Math.abs(v)}°`}
		/>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Facets</dt><dd>{facts?.facets ?? '--'}</dd></div>
			<div>
				<dt>Folds away / towards</dt>
				<dd>{facts ? `${facts.mountains} / ${facts.valleys}` : '--'}</dd>
			</div>
			<div><dt>Layers under the knife</dt><dd>{facts?.layers ?? '--'}</dd></div>
			<div><dt>Outline to one cut</dt><dd>{facts ? `${(facts.way / facts.cut).toFixed(1)} : 1` : '--'}</dd></div>
			<div>
				<dt>Paper gives, on the way</dt>
				<dd>{phase === 'ready' ? given(status!.stretch.whole) : '--'}</dd>
			</div>
			<div><dt>Found in</dt><dd>{phase === 'ready' ? `${(status!.took / 1000).toFixed(1)} s` : '--'}</dd></div>
		</dl>
	{/snippet}
</Instrument>

<style>
	/* A finger that moves up or down is on its way through the page. */
	canvas {
		touch-action: pan-y;
	}

	.field-label {
		margin-bottom: var(--space-2);
		font-size: var(--text-small);
		font-weight: 520;
	}

	.outlines {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
	}

	.actions {
		display: grid;
		/* Side by side where both have room for their words. */
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr));
		gap: var(--space-2);
		margin-top: var(--space-3);
	}

	.button[aria-disabled='true'] {
		opacity: 0.5;
	}
</style>
