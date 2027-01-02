<!--
	Light as waves: a clear pane, three lamps, and a card on a rail. The pane only makes light late,
	by less than the thickness of a hair. One relief writes nine words: another for every lamp, and
	others again wherever the card stands.
-->
<script module lang="ts">
	/** The words of the last pane. They wait while the light goes another way. */
	let kept: string[][] | null = null;
</script>

<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import { mountScene } from '$lib/engine/gl';
	import { cardAt, DEEP, LAMPS, PIXEL, PLACES } from '$lib/engine/hologram/light';
	import {
		createHologramScene,
		REACH,
		sizeOf,
		type HologramParams,
		type HologramScene,
		type HologramStatus
	} from '$lib/engine/hologram/scene';
	import { ATTEMPTS } from '$lib/engine/hologram/search';
	import { follow, say } from '../address';
	import { putDown } from '../made.svelte';
	import { save } from '../save';
	import { Stage } from '../stage.svelte';
	import Chip from '../controls/Chip.svelte';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import WordField from '../controls/WordField.svelte';
	import WordInput from '../controls/WordInput.svelte';
	import { clip, forgetWord } from '../word';

	let { picker }: { picker: Snippet } = $props();

	/** What goes with a word picked from the list: card by card, lamp by lamp. The words of one lamp
	 * are about equally long, so that none has to hide from a longer one. */
	const company: Record<string, string> = {
		ONE: 'ONE CLEAR PANE HAS NINE WORDS FOR THREE LAMPS',
		LIGHT: 'LIGHT GOES IN WAVES MEET AS WORDS COME OUT',
		SUN: 'SUN MOON STARS SEA SAND STONE DAY DUSK NIGHT',
		빛: '빛 소리 물결 해 바람 구름 달 이슬 안개'
	};
	const words = Object.keys(company);
	/** Nine words in the order in which they are read, as the scene takes them: by lamp, then by place. */
	const sorted = (read: readonly string[]) =>
		LAMPS.map((_, lamp) => PLACES.map((_, place) => read[3 * place + lamp] ?? ''));
	const inOrder = (table: readonly (readonly string[])[]) =>
		PLACES.flatMap((_, place) => LAMPS.map((_, lamp) => table[lamp][place]));
	const first = sorted(company.ONE.split(' '));
	const near = PLACES[0] / 1000;
	const defaults = { away: near, etched: 1 };

	let params = $state<HologramParams>({
		...defaults,
		lamps: [true, true, true],
		words: (kept ?? first).map((row) => [...row])
	});
	let status = $state<HologramStatus | null>(null);

	const lab = new Stage<HologramScene>({
		start: () => later(),
		lost: () => (status = null)
	});
	const run = lab.mount(mountScene, (canvas) =>
		createHologramScene(canvas, params, {
			onStatus: (s) => (status = s),
			onStats: (f) => (lab.fps = f),
			onAway: (away) => (params.away = away)
		})
	);

	$effect(() => {
		void [params.away, params.etched, ...params.lamps];
		untrack(() => lab.scene?.wake());
	});

	const later = (delay = 0) => lab.later(() => lab.scene?.make(), delay);
	function take(word: string, delay: number) {
		if (!delay && company[word]) params.words = sorted(company[word].split(' '));
		else params.words[0][0] = word;
		later(delay);
	}

	// The other eight go into the address as well, unless they are the ones to be expected. So does the
	// first where it is blank: a link without a word would leave the choice of one to the page.
	const expected = (word: string) => [word, ...(company[word] ?? company.ONE).split(' ').slice(1)];
	follow((said, early) => {
		if (said.hologram === undefined) return;
		const [word] = params.words[0];
		if (said.rest !== undefined) {
			const rest = said.rest.split('\n').map((other) => clip(other, 8));
			params.words = sorted(said.word === undefined && rest.length > 8 ? rest : [word, ...rest]);
		} else if (!early) params.words = sorted(expected(word));
		else return;
		later();
	});
	$effect(() => {
		kept = params.words.map((row) => [...row]);
		const [word, ...rest] = inOrder(kept);
		const blank = !word.trim();
		const plain = !blank && rest.join('\n') === expected(word).slice(1).join('\n');
		const others = (blank ? ['', ...rest] : rest).join('\n');
		const timer = setTimeout(() => say({ rest: plain ? undefined : others }), 250);
		return () => clearTimeout(timer);
	});

	const ready = $derived(status?.phase === 'ready');
	const results = $derived(status?.results ?? []);
	const centimetres = (mm: number) => `${(mm / 10).toFixed(1)} cm`;
	/** The place that the card stands at. */
	const place = $derived(PLACES.findIndex((away) => Math.abs(away / 1000 - params.away) < 1));
	/** What can be read on the card, once somebody has looked: nothing is known while it moves. */
	const here = $derived(status?.here?.away === params.away ? status.here : null);
	const readout = $derived.by(() => {
		if (!status) return 'Hologram';
		if (status.phase === 'blank') return 'Hologram / no word';
		if (status.phase === 'searching') return `Polishing / ${status.attempts} of ${ATTEMPTS}`;
		if (!here) return centimetres(params.away);
		return `${centimetres(params.away)}${here.words.length ? '' : here.asked.length && status.glass ? ' / not sharp' : ' / dark'}`;
	});
	const contrasts = $derived(results.map(({ contrast }) => contrast));
	const least = $derived(results.length ? Math.min(...contrasts) : null);
	const mean = $derived(
		results.length ? contrasts.reduce((a, b) => a + b, 0) / results.length : null
	);
	const share = $derived(
		results.length ? results.reduce((sum, r) => sum + r.share, 0) / results.length : null
	);
	const offs = $derived((status?.checks ?? []).map((check) => check.off));
	const worst = $derived(Math.min(...(status?.checks ?? []).map((check) => check.contrast)));
	const whole = (v: number) => `${(100 * v).toFixed(0)}%`;
	const percent = (v: number) => `${(100 * v).toFixed(1)}%`;
	/** Lamps that have nothing to say where the card stands, and what they write in other places. */
	const passing = $derived(
		place < 0 || !status
			? []
			: LAMPS.map(({ name }, lamp) => ({
					name,
					mute: params.lamps[lamp] && !status!.words[lamp]?.[place]?.trim(),
					others: (status!.words[lamp] ?? []).filter((word) => word.trim())
				})).filter(({ mute, others }) => mute && others.length)
	);
	const count = $derived(status?.words.flat().filter((word) => word.trim()).length ?? 0);

	const spoken = $derived.by(() => {
		if (lab.unsupported || !status) return '';
		if (status.phase === 'blank') return 'Type a word for the pane.';
		if (status.phase === 'searching') return 'Looking for the relief of the pane.';
		if (!here) return '';
		const at = `The card at ${Math.round(here.away) / 10} centimetres`;
		if (here.asked.length && !here.words.length && status.glass) return `${at} shows no word that is sharp.`;
		return `${at} says ${here.words.join(', ') || 'nothing'}.`;
	});
	$effect(() => {
		const mine = ready && status?.left === 'whole' && params.etched === 1 && results[0];
		if (mine && mine.lamp === 0 && mine.place === 0)
			putDown(
				'Hologram',
				mine.word,
				`letters ${mine.contrast.toFixed(0)} times as bright as the card beside them${count > 1 ? `. One of ${count} words in the pane` : ''}`
			);
	});
	const isDefault = $derived(
		params.away === defaults.away &&
			params.etched === 1 &&
			params.lamps.every(Boolean) &&
			(status?.left ?? 'whole') === 'whole' &&
			inOrder(params.words).join(' ') === company.ONE
	);

	async function savePane() {
		const picture = ready && (await lab.scene?.save());
		if (picture) save(picture, 'image/png', 'mk01-hologram.png');
	}
	function slideTo(k: number) {
		if (lab.scene) lab.scene.slide(k);
		else params.away = PLACES[k] / 1000;
	}
	const pieces = [
		{ left: 'whole', label: 'Whole' },
		{ left: 'half', label: 'Half' },
		{ left: 'quarter', label: 'A quarter' }
	] as const;
</script>

<Instrument
	label="A clear pane in front of three lamps, and the words it writes on a card"
	hudLeft={readout}
	hudWord={ready ? here?.words.join(' ') : undefined}
	hudRight={lab.fps ? `${lab.fps} fps` : '-- fps'}
	unsupported={lab.unsupported}
	paused={lab.paused}
	onreset={() => {
		forgetWord();
		lab.scene?.hold();
		Object.assign(params, defaults, {
			lamps: [true, true, true],
			words: first.map((row) => [...row])
		});
		later();
	}}
	resetDisabled={isDefault}
>
	{#snippet stage()}
		<canvas {@attach run} aria-hidden="true"></canvas>
		<p class="sr-only" aria-live="polite">{spoken}</p>
	{/snippet}

	{#snippet controls()}
		{@render picker()}
		<div>
			<Range
				id="ho-away"
				label="Card"
				bind:value={params.away}
				min={REACH[0]}
				max={REACH[1]}
				step={1}
				format={centimetres}
			/>
			<div class="row" role="group" aria-label="Slide the card to">
				{#each PLACES as away, k (away)}
					<Chip pressed={place === k} onclick={() => slideTo(k)}>{away / 10000} cm</Chip>
				{/each}
			</div>
		</div>
		<WordField id="ho-word" medium="Hologram" value={params.words[0][0]} {words} onword={take}>
			One clear pane. What it writes depends on the lamp, and on where the card stands. The beam is
			drawn nine times as short as it is: here the card is {(cardAt(1000 * params.away)[0] / 1000).toFixed(1)} mm wide.
		</WordField>
		<div>
			<table>
				<caption class="sr-only">The words, by lamp and by distance. A lamp can be switched off.</caption>
				<thead>
					<tr>
						<td></td>
						{#each PLACES as away (away)}
							<th scope="col">{away / 10000} cm</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each LAMPS as { name }, lamp (name)}
						<tr>
							<th scope="row">
								<button
									type="button"
									class="lamp {name.toLowerCase()}"
									aria-pressed={params.lamps[lamp]}
									aria-label="{name} lamp"
									onclick={() => (params.lamps[lamp] = !params.lamps[lamp])}
								></button>
							</th>
							{#each PLACES as away, k (away)}
								<td class:long={params.words[lamp][k].length > 6}>
									{#if lamp + k}
										<label class="sr-only" for="ho-word-{lamp}-{k}">
											{name}, at {away / 10000} centimetres
										</label>
										<WordInput
											id="ho-word-{lamp}-{k}"
											value={params.words[lamp][k]}
											small
											ontyped={(word) => {
												params.words[lamp][k] = word;
												later(400);
											}}
										/>
									{:else}
										<span class="own">{params.words[0][0] || '–'}</span>
									{/if}
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
			{#each passing as { name, others } (name)}
				<p class="note">
					{name} has no word here. What glows in its row is light on its way to {others.join(' and ')}.
				</p>
			{/each}
		</div>
		<div>
			<p class="title" id="ho-glass">Glass</p>
			<div class="row" role="group" aria-labelledby="ho-glass">
				{#each pieces as { left, label } (left)}
					<Chip pressed={status?.left === left} onclick={() => lab.scene?.take(left)}>{label}</Chip>
				{/each}
			</div>
			<p class="note">
				The mount around it is black, and stops the light that misses the glass. To cover more, drag
				across the magnified pane.
			</p>
		</div>
		<Range
			id="ho-etched"
			label="Error in depth"
			bind:value={() => 100 * (params.etched - 1), (v) => (params.etched = 1 + v / 100)}
			min={-10}
			max={10}
			step={0.5}
			format={(v) => `${v > 0 ? '+' : ''}${v.toFixed(1).replace('-', '−')}%`}
		/>
		<div>
			<button type="button" class="button button--quiet" onclick={savePane} aria-disabled={!ready}
				>Save the relief as PNG</button
			>
			<p class="note">
				Fused silica, {sizeOf(status?.many ?? 512).toFixed(1)} mm wide, etched up to {DEEP} µm deep in squares
				of {PIXEL} µm. The picture shows it from the side of the lamps. No such pane has been made yet.
			</p>
			<p class="note check">
				{#if status?.unchecked}
					The long sum failed here, so nobody has checked this pane.
				{:else if offs.length && status}
					{offs.length < count
						? `One row through ${offs.length} of ${count} words`
						: count > 1
							? 'One row through every word'
							: 'One row through the word'} was added up again, wave by wave, from
					all {(status.many ** 2).toLocaleString('en')} squares of the whole pane. There, too, the letters are at least
					{worst.toFixed(0)} times as bright as the card between them, in the light of their own lamp. The quick sum
					is off by {whole(offs.reduce((a, b) => a + b) / offs.length)} of the light on average, and by
					{whole(Math.max(...offs))} in the worst row.
				{:else}
					Every finished pane is checked by adding up its waves the long way.
				{/if}
			</p>
		</div>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Squares</dt><dd>{status ? (status.many ** 2).toLocaleString('en') : '--'}</dd></div>
			<div><dt>Letters to card</dt><dd>{mean === null ? '--' : `${mean.toFixed(1)} : 1`}</dd></div>
			<div><dt>At worst</dt><dd>{least === null ? '--' : `${least.toFixed(1)} : 1`}</dd></div>
			<div><dt>Light in a word</dt><dd>{share === null ? '--' : percent(share)}</dd></div>
			<div><dt>Glass left</dt><dd>{status ? `${(100 * status.glass).toFixed(0)}%` : '--'}</dd></div>
			<div><dt>Found in</dt><dd>{ready && status ? `${(status.took / 1000).toFixed(1)} s` : '--'}</dd></div>
		</dl>
	{/snippet}
</Instrument>

<style>
	canvas {
		touch-action: pan-y;
	}

	table {
		width: calc(100% + 2 * var(--space-1));
		border-spacing: var(--space-1);
		margin: calc(-1 * var(--space-1));
		table-layout: fixed;
	}

	th,
	td {
		padding: 0;
	}

	thead th {
		color: var(--fg-2);
		font-size: 0.75rem;
		font-weight: 450;
		text-align: left;
	}

	thead td,
	tbody th {
		width: 2rem;
	}

	.own {
		display: block;
		overflow: hidden;
		padding-inline: var(--space-2);
		font-size: var(--text-small);
		font-weight: 600;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* Three to a row: there is no room to spare. */
	table td :global(input.small) {
		padding-inline: var(--space-2);
		text-overflow: ellipsis;
	}

	/* A phone zooms in on a field with smaller letters. */
	@media (pointer: fine) {
		table td :global(input.small) {
			font-size: 0.875rem;
		}

		table td.long :global(input.small),
		.long .own {
			padding-inline: var(--space-1);
			font-size: 0.75rem;
		}
	}

	@media (max-width: 24rem) {
		table td :global(input.small) {
			padding-inline: var(--space-1);
			font-size: 0.8125rem;
		}
	}

	.lamp {
		display: block;
		width: 1.5rem;
		height: 1.5rem;
		border: 2px solid var(--lamp);
		border-radius: 50%;
		background: none;
		transition: background var(--duration-2) var(--ease-out);
	}

	.lamp[aria-pressed='true'] {
		background: var(--lamp);
	}

	.red {
		--lamp: #e5322d;
	}

	.green {
		--lamp: #12924a;
	}

	.blue {
		--lamp: #3c62f0;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		margin-top: var(--space-3);
	}

	.title {
		font-size: var(--text-small);
		font-weight: 520;
	}

	.button[aria-disabled='true'] {
		opacity: 0.4;
		cursor: default;
	}

	.check {
		min-height: 7lh;
	}

	@media (pointer: coarse) {
		.lamp {
			width: 1.75rem;
			height: 1.75rem;
		}
	}

	@media (forced-colors: active) {
		.lamp {
			--lamp: ButtonText;
			forced-color-adjust: none;
		}
	}
</style>
