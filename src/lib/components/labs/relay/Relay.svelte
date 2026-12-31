<!--
	The relay: six engines hand a word down a line. Each is given the picture that
	the one before it made and nothing else, works out what would make that picture,
	and lets it happen. Somebody who does not know the word reads every picture.
-->
<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { createDesk, type Desk } from '$lib/engine/desk';
	import type { Picture } from '$lib/engine/relay/picture';
	import type { HandName } from '$lib/engine/relay/stations';
	import type { Leg, RelayJob, RelayNews } from '$lib/engine/relay/work';
	import Chip from '../controls/Chip.svelte';
	import WordInput from '../controls/WordInput.svelte';
	import { followWord, giveWord, lastWord, leaveWord, linkTo, media, type Medium } from '../word';
	import Sheet from './Sheet.svelte';

	const trades: Record<HandName, { medium: Medium['name']; does: string }> = {
		machine: {
			medium: 'Machine',
			does: 'finds lines in it, cuts three cams that take a pen along them, and turns the crank'
		},
		marbles: {
			medium: 'Marbles',
			does: 'fills it with marbles, runs time back until they are a gas, and lets them come together'
		},
		sound: {
			medium: 'Sound',
			does: 'finds a sound that looks like it, and draws that sound'
		},
		glass: {
			medium: 'Light',
			does: 'shapes a pane of glass that throws it on a table, and sends 600,000 rays through'
		},
		life: {
			medium: 'Life',
			does: 'lays it out in cells, finds what they were before in the Game of Life, and lets that live on'
		},
		solid: {
			medium: 'Shadow',
			does: 'carves a solid that has it in its shadow, on posts where a piece would hang in the air, and puts it in the light'
		}
	};
	const mediumOf = (hand: HandName) => media.find(({ name }) => name === trades[hand].medium)!;

	let word = $state('LIGHT');
	const words = ['LIGHT', '2026', 'Hello', 'Quartz', 'BONES'];
	let line = $state<{ hand: HandName; out: boolean }[]>(
		(Object.keys(trades) as HandName[]).map((hand) => ({ hand, out: false }))
	);
	let legs = $state.raw<Partial<Record<HandName, Leg>>>({});
	/** What goes in at the top: the printed word, or what came out of the lap before. */
	let first = $state.raw<Picture | null>(null);
	let busy = $state<HandName | null>(null);
	/** The reader looks at a picture before the first hand gets it. */
	let waiting = $state(false);
	let failed = $state(false);
	let lap = $state(1);
	let laps = $state<{ text: string | null; same: boolean }[]>([]);
	/** Lap after lap, until nobody can read it. */
	let going = $state(false);
	let readable = $state(true);
	/** The word that is on its way. The field may hold the next one already. */
	let given = $state('');
	/** What the reader makes of it before anybody had it, if it is this word. */
	let printed = $state<string | null>(null);
	let ready = $state(false);

	const hands = $derived(line.filter(({ out }) => !out).map(({ hand }) => hand));
	const done = $derived(
		first !== null && !busy && !waiting && hands.every((hand) => legs[hand])
	);
	const last = $derived(done && hands.length ? legs[hands[hands.length - 1]] : undefined);
	/** A word can wear out, but this page is not to run for ever. */
	const MOST = 12;

	type Tools = {
		print: typeof import('$lib/engine/relay/print');
		same: typeof import('$lib/engine/relay/reader').sameWord;
		desk: Desk<RelayJob>;
		sizes: RelayJob['sizes'];
		family: string;
	};
	let tools: Tools | null = null;
	let running: HandName[] = [];

	/** Has the picture passed on from this hand. Those before it keep what they have. */
	function passFrom(at: number) {
		if (!tools || !first) return;
		running = hands.slice(at);
		wiped = wiped.filter((hand) => !running.includes(hand));
		legs = Object.fromEntries(hands.slice(0, at).map((hand) => [hand, legs[hand]!]));
		failed = false;
		// What was just printed, or wiped over, has not been read yet.
		const before = at ? legs[hands[at - 1]]! : null;
		const reread = readable && (before ? !before.reading : lap === 1 && printed === null);
		busy = reread ? null : (running[0] ?? null);
		waiting = reread;
		if (!busy && !reread) {
			tools.desk.stop();
			return finish();
		}
		tools.desk.start({
			picture: passedBy(at - 1) ?? first,
			order: [...running],
			reread,
			sizes: readable ? tools.sizes : []
		});
	}
	/** What the reader makes of a picture that no hand has just made. */
	function heard({ text, left }: NonNullable<Leg['reading']>) {
		waiting = false;
		const hand = hands[hands.length - running.length - 1];
		if (!hand) printed = text;
		else if (legs[hand]) legs = { ...legs, [hand]: { ...legs[hand], reading: { text, left } } };
	}
	/** What a hand passes on: its own work, or what it was given if it could do nothing. */
	const passedBy = (at: number): Picture | null => {
		for (let k = at; k >= 0; k--) {
			const out = legs[hands[k]]?.work?.out;
			if (out) return out;
		}
		return first;
	};

	let asked = 0;
	async function begin() {
		if (!tools || (first && word.trim() === given)) return;
		const mine = ++asked;
		going = false;
		tools.desk.stop();
		const { typeReady } = await import('$lib/engine/word');
		await typeReady(document.body, word, 680);
		if (mine !== asked || !tools) return;
		given = word.trim();
		readable = tools.print.knows(given);
		first = given ? tools.print.printed(given, tools.family) : null;
		lap = 1;
		laps = [];
		legs = {};
		printed = null;
		busy = null;
		waiting = false;
		if (first) passFrom(0);
	}
	function again() {
		const end = passedBy(hands.length - 1);
		if (!done || !end || !hands.length || lap >= MOST) return void (going = false);
		first = end;
		lap += 1;
		passFrom(0);
	}
	function finish() {
		busy = null;
		if (!hands.length) return void (going = false);
		const text = legs[hands[hands.length - 1]]?.reading?.text ?? null;
		const same = text !== null && tools!.same(text, given);
		laps = [...laps.slice(0, lap - 1), { text, same }];
		if (going && same) again();
		else going = false;
	}

	let timer = 0;
	const later = (delay: number) => {
		clearTimeout(timer);
		timer = window.setTimeout(begin, delay);
	};
	followWord((next) => {
		word = next;
		if (tools) later(0);
	});

	let theme = $state(0);
	/** Fetches the printer and the reader, and has the alphabet drawn. */
	async function unpack() {
		const family = getComputedStyle(document.body).fontFamily;
		const [print, { sameWord }] = await Promise.all([
			import('$lib/engine/relay/print'),
			import('$lib/engine/relay/reader'),
			document.fonts.load(`680 64px ${family}`, 'Aa1')
		]);
		return { print, sameWord, family, sizes: await print.alphabets(family) };
	}
	onMount(() => {
		let gone = false;
		unpack().then(
			({ print, sameWord, family, sizes }) => {
				if (gone) return;
				const desk = createDesk<RelayJob, RelayNews>(
					() =>
						new Worker(new URL('../../../engine/relay/relay.worker.ts', import.meta.url), {
							type: 'module'
						}),
					async () => (await import('$lib/engine/relay/work')).relay,
					{
						news(news) {
							if (news.type === 'busy') busy = running[news.at];
							else if (news.type === 'read') heard(news.reading);
							else legs = { ...legs, [running[news.at]]: news.leg };
						},
						done: finish,
						failed() {
							busy = null;
							going = false;
							failed = true;
						}
					}
				);
				tools = { print, same: sameWord, desk, sizes, family };
				ready = true;
				begin();
			},
			() => (failed = true)
		);
		const repaint = () => (theme += 1);
		const scheme = matchMedia('(prefers-color-scheme: dark)');
		scheme.addEventListener('change', repaint);
		const watch = new MutationObserver(repaint);
		watch.observe(document.documentElement, { attributeFilter: ['data-theme'] });
		return () => {
			gone = true;
			clearTimeout(timer);
			leaveWord();
			tools?.desk.destroy();
			tools = null;
			scheme.removeEventListener('change', repaint);
			watch.disconnect();
		};
	});

	/** Another order, or somebody less. Whoever stands before the change is not asked again. */
	function change(to: typeof line) {
		const before = hands;
		going = false;
		line = to;
		if (!first) return;
		const now = hands;
		let same = 0;
		while (same < now.length && now[same] === before[same] && legs[now[same]]) same += 1;
		laps = laps.slice(0, lap - 1);
		passFrom(same);
	}
	let moved = $state('');
	async function move(event: MouseEvent, at: number, by: -1 | 1) {
		const button = event.currentTarget as HTMLElement;
		const to = [...line];
		[to[at], to[at + by]] = [to[at + by], to[at]];
		change(to);
		moved = `${trades[to[at + by].hand].medium} is number ${at + by + 1} of ${to.length} now.`;
		// The row may have been taken out and put back on the way, and the focus with it.
		await tick();
		button.focus();
	}
	function leave(at: number) {
		moved = '';
		change(line.map((one, i) => (i === at ? { ...one, out: !one.out } : one)));
	}

	/** Whose work a thumb went over. */
	let wiped = $state<HandName[]>([]);
	/** A thumb went over what this hand passed on. */
	function spoil(hand: HandName, out: Picture) {
		const leg = legs[hand];
		if (!leg?.work) return;
		going = false;
		legs = { ...legs, [hand]: { ...leg, work: { ...leg.work, out }, reading: null } };
		wiped = [...wiped.filter((one) => one !== hand), hand];
		laps = laps.slice(0, lap - 1);
		passFrom(hands.indexOf(hand) + 1);
	}
	/** The same without a pointer: a band across the middle of the ink. */
	function wipeMiddle(hand: HandName) {
		const out = legs[hand]?.work?.out;
		if (!out) return;
		const { width, height } = out;
		const ink = out.ink.slice();
		const rows = Array.from({ length: height }, (_, y) => y).filter((y) =>
			ink.subarray(y * width, (y + 1) * width).some((v) => v > 0.6)
		);
		const middle = rows[Math.floor(rows.length / 2)] ?? height / 2;
		ink.fill(0, Math.max(0, middle - 9) * width, (middle + 9) * width);
		spoil(hand, { width, height, ink });
	}

	const percent = (v: number) => `${Math.round(100 * v)}%`;
	const verdict = $derived.by(() => {
		if (failed) return 'The relay stopped. Reload the page to try again.';
		if (!ready) return '';
		if (!word.trim() && !given) return 'Type a word to pass on.';
		if (!hands.length) return 'Nobody is left to pass it on.';
		if (!first || !done) return '';
		const many = lap === 1 ? '' : ` after ${lap} laps`;
		if (!readable) return `“${given}” has been passed on${many}. What is left of it is for you to say.`;
		// Then what comes out says little.
		if (printed !== null && !tools?.same(printed, given))
			return `The reader takes even the printed “${given}” for “${printed}”. So what is left of it is for you to say.`;
		const text = last?.reading?.text;
		if (!text) return `“${given}” went in. Nothing that can be read came out${many}.`;
		return laps[lap - 1]?.same
			? `“${given}” went in, and “${text}” is what the reader reads${many}.`
			: `“${given}” went in. The reader reads “${text}”${many}.`;
	});
	const doing = $derived(
		busy
			? `${trades[busy].medium} has it, number ${hands.indexOf(busy) + 1} of ${hands.length}.`
			: 'Getting ready.'
	);
	/** For those who listen: when a lap begins, and how the one before it ended. */
	const spoken = $derived.by(() => {
		if (verdict) return verdict;
		if (!given || !ready) return '';
		const before = laps[lap - 2];
		return `${before ? `Lap ${lap - 1} read “${before.text || 'nothing'}”. ` : ''}Lap ${lap} begins.`;
	});
	const open = $derived(done && hands.length > 0 && lap < MOST);
	let live = $state(false);
	onMount(() => void (live = true));
</script>

<section class="wrap relay" aria-label="The relay">
	<div class="ask">
		<label for="relay-word">Word</label>
		<WordInput
			id="relay-word"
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

		<p class="verdict h4" aria-hidden="true" class:now={!verdict}>{verdict || doing}</p>
		<p class="sr-only" aria-live="polite">{spoken}</p>
		<p class="sr-only" aria-live="polite">{moved}</p>
		<noscript><p class="note">The relay needs JavaScript.</p></noscript>
		<div class="actions">
			<button type="button" aria-disabled={!open} onclick={() => open && again()}>Another lap</button>
			<button
				type="button"
				aria-disabled={!going && !(open && laps[lap - 1]?.same)}
				onclick={() => {
					if (going) going = false;
					else if (open && laps[lap - 1]?.same) {
						going = true;
						again();
					}
				}}>{going ? 'Stop after this lap' : 'Until it cannot be read'}</button
			>
		</div>
		{#if laps.length && readable}
			<ol class="laps tabular" aria-label="What was read after each lap">
				{#each laps as { text, same }, i (i)}
					<li class:same>Lap {i + 1} <b>{text || 'nothing'}</b></li>
				{/each}
			</ol>
		{/if}
		{#if lap >= MOST}<p class="note">Twelve laps are the most.</p>{/if}
		<div class="note">
			<p>
				The reader is not told the word. It knows how A to Z, a to z, the digits and . ! ? &amp; - look in
				this typeface, and finds the row of signs that fits best.
			</p>
			<p>
				Wipe over a picture, change the order, or leave somebody out: everyone after that starts again
				with what is left.
			</p>
		</div>
	</div>

	<ol role="list" class="line">
		<li>
			<div class="who">
				<h2 class="h4">{lap === 1 ? 'What goes in' : `What goes into lap ${lap}`}</h2>
				<p class="does">
					{lap === 1
						? 'The word, printed once. From here on there are only pictures.'
						: 'What came out of the lap before.'}
				</p>
			</div>
			<figure class="first">
				<Sheet picture={first} {theme} />
				<figcaption>
					{#if lap === 1 && printed !== null}Reads <b>{printed || 'nothing'}</b>{:else}&nbsp;{/if}
				</figcaption>
			</figure>
		</li>
		{#each line as { hand, out }, i (hand)}
			{@const leg = legs[hand]}
			{@const { medium, does } = trades[hand]}
			<li class:out class:busy={busy === hand}>
				<div class="who">
					<h2 class="h4">
						<a href={live ? linkTo(mediumOf(hand), lastWord() || word) : `/labs/${mediumOf(hand).slug}`}
							>{medium}</a
						>
					</h2>
					<p class="does">{does}</p>
					<div class="turns">
						<button
							type="button"
							aria-disabled={i === 0}
							aria-label="Move {medium} up"
							onclick={(event) => i > 0 && move(event, i, -1)}>↑</button
						>
						<button
							type="button"
							aria-disabled={i === line.length - 1}
							aria-label="Move {medium} down"
							onclick={(event) => i < line.length - 1 && move(event, i, 1)}>↓</button
						>
						<button type="button" aria-pressed={out} onclick={() => leave(i)}
							>Leave out<span class="sr-only"> {medium}</span></button
						>
						<button
							type="button"
							aria-disabled={!leg?.work || out}
							onclick={() => !out && wipeMiddle(hand)}
							>Wipe<span class="sr-only"> what {medium} passed on</span></button
						>
					</div>
				</div>
				{#if !out}
					<figure>
						<Sheet picture={leg?.work?.cause ?? null} cause {theme} />
						<figcaption>
							{#if leg}{leg.work?.said ??
									'Found nothing that makes this'}{:else if busy === hand}Looking for a cause{:else}&nbsp;{/if}
						</figcaption>
					</figure>
					<figure>
						<Sheet
							picture={leg ? (leg.work?.out ?? passedBy(hands.indexOf(hand))) : null}
							{theme}
							onwipe={leg?.work ? (wiped) => spoil(hand, wiped) : undefined}
						/>
						<figcaption>
							{#if leg}
								{#if wiped.includes(hand)}Wiped over by hand{:else if leg.work}<span
										title="100% is the same picture, 0% no more alike than chance"
										>{percent(leg.like)} like what it was given</span
									>{:else}Passed on as it was{/if}{#if leg.reading}, reads
									<b>{leg.reading.text || 'nothing'}</b>{/if}
							{:else}&nbsp;{/if}
						</figcaption>
					</figure>
				{/if}
			</li>
		{/each}
	</ol>
</section>

<style>
	.relay {
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
		align-items: start;
		gap: var(--space-6) var(--space-7);
		margin-bottom: var(--space-9);
	}

	/* Beside the line, it says how far the word is, wherever one looks. */
	.ask {
		position: sticky;
		top: calc(var(--header-height, 4rem) + var(--space-5));
	}

	label {
		display: block;
		margin-bottom: var(--space-2);
		font-size: var(--text-small);
		font-weight: 520;
	}

	.words {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		margin-top: var(--space-3);
	}

	.verdict {
		min-height: 5.2em;
		margin-top: var(--space-6);
	}

	.now {
		color: var(--fg-3);
	}

	.note {
		margin-top: var(--space-4);
		max-width: 34em;
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.note p + p {
		margin-top: var(--space-2);
	}

	.line {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.line > li {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-4) var(--gutter);
		padding-block: var(--space-5) var(--space-6);
		border-top: var(--hairline) solid var(--line);
	}

	.line > li:first-child {
		padding-top: 0;
		border-top: 0;
	}

	.line > li.out {
		color: var(--fg-2);
	}

	.who {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: subgrid;
		align-items: end;
		row-gap: var(--space-2);
	}

	.who h2 {
		grid-column: 1 / -1;
	}

	h2 a:hover {
		color: var(--accent);
	}

	.busy h2::after {
		content: '';
		display: inline-block;
		width: 8px;
		height: 8px;
		margin-left: var(--space-2);
		border-radius: 50%;
		background: var(--accent);
	}

	.does {
		color: var(--fg-2);
		font-size: var(--text-small);
	}

	.turns,
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
	}

	button {
		min-height: 2rem;
		padding: 2px var(--space-3);
		border: var(--hairline) solid var(--line-strong);
		border-radius: 999px;
		background: none;
		color: var(--fg);
		font-size: 0.8125rem;
	}

	button:hover:not([aria-disabled='true']),
	button[aria-pressed='true'] {
		border-color: var(--fg);
	}

	button[aria-pressed='true'] {
		background: var(--fg);
		color: var(--bg);
	}

	/* Not `disabled`: that would throw the focus away while the line is busy. */
	button[aria-disabled='true'] {
		opacity: 0.45;
		cursor: default;
	}

	.actions {
		gap: var(--space-2);
		margin-top: var(--space-4);
	}

	.actions button {
		min-height: 2.75rem;
		padding-inline: var(--space-4);
		font-size: var(--text-small);
	}

	figure {
		min-width: 0;
	}

	.first {
		grid-column: 2;
	}

	figure :global(canvas) {
		border-radius: var(--radius-m);
		background: var(--bg-raised);
	}

	figcaption {
		min-height: 2.6em;
		margin-top: var(--space-2);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	b {
		color: var(--fg);
		font-weight: 620;
	}

	.laps {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-4);
		margin-top: var(--space-4);
		padding: 0;
		list-style: none;
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.laps li:not(.same) b {
		color: var(--fg-2);
		text-decoration: line-through;
	}

	@media (forced-colors: active) {
		button[aria-pressed='true'] {
			outline: 3px solid;
		}
	}

	@media (max-width: 63.99rem) {
		.relay {
			grid-template-columns: 1fr;
		}

		.ask {
			position: static;
		}

		.verdict {
			min-height: 3.9em;
		}
	}

	@media (max-width: 47.99rem) {
		.line > li {
			grid-template-columns: 1fr;
		}

		.first {
			grid-column: 1;
		}
	}
</style>
