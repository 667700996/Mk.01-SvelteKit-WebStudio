<!--
	Every order in which a few writes to one cell can reach the replicas, each state a dot. Take one
	of the three rules away, and the shortest way for things to go wrong lights up.
-->
<script lang="ts">
	import { onMount, untrack, type Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import {
		check,
		DIFFER,
		WRONG,
		type News,
		type Question,
		type Ring,
		type Verdict
	} from '$lib/engine/crdt/check';
	import { play, schedule } from '$lib/engine/crdt/schedule';
	import { createTree, type TreeScene } from '$lib/engine/crdt/tree';
	import { origin, step, wrong } from '$lib/engine/crdt/world';
	import { createDesk, type Desk } from '$lib/engine/desk';
	import { mountScene } from '$lib/engine/gl';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Toggle from '../controls/Toggle.svelte';
	import Account from './Account.svelte';
	import { ASKED, copyOf } from './asked';
	import { onVisitor } from './visitor';
	import { blame, finding as findingWords, number, plural, RULE_NAMES, size, worth } from './words';

	let {
		picker,
		question = $bindable(),
		showing = $bindable()
	}: {
		picker: Snippet;
		question: Question;
		/** It plays by itself: the question, then the same with a rule gone, and back. */
		showing: boolean;
	} = $props();

	const isAsked = $derived(JSON.stringify(question) === JSON.stringify(ASKED));

	let asking = $state.raw<Question>(ASKED);
	let rings = $state.raw<Ring[]>([]);
	let verdict = $state.raw<Verdict | null>(null);
	/** The state whose schedule is told: how many moves deep, and its place in that ring. */
	let chosen = $state.raw<{ depth: number; place: number } | null>(null);
	let colours = $state({ empty: '', writes: [] as string[], differ: '', wrong: '' });
	/** Why there is no picture, if there is none. The rest of the lab does without. */
	let blank = $state('');
	/** States found so far, while the ring in hand is still open. */
	let soFar = $state(1);
	let thread = $state('--');
	let spoken = $state('');
	let failed = $state('');
	let tree: TreeScene | null = null;
	let desk: Desk<Question> | null = null;

	const states = $derived(rings.reduce((sum, { moves }) => sum + moves.length, 1));
	const way = $derived(chosen && schedule(rings, chosen.depth, chosen.place));
	const told = $derived(way && play(way.moves, asking.replicas, asking.rules));
	/** Does the play end as the search said it does? */
	const agrees = $derived.by(() => {
		if (!chosen || !told) return null;
		const [first, ...rest] = told.shows;
		const show = rest.some((other) => other !== first) ? DIFFER : first === null ? 0 : first + 1;
		return (rings[chosen.depth - 1].shows[chosen.place] & ~WRONG) === show;
	});
	const fault = $derived(
		way &&
			wrong(
				way.moves.reduce((world, move) => step(world, move, asking.rules), origin(asking.replicas))
			)
	);
	const why = $derived.by(() => {
		if (!told || !verdict) return '';
		if (fault) return blame(fault, told.shows);
		return verdict.failure ? 'The state at the end of this schedule is sound.' : '';
	});
	const finding = $derived(findingWords(verdict, rings, states));
	const note = $derived(!verdict || verdict.failure ? '' : worth(asking));

	/** The same way round the circle, in another ring. */
	const share = (depth: number) =>
		chosen
			? Math.floor(
					((chosen.place + 0.5) / rings[chosen.depth - 1].moves.length) *
						rings[depth - 1].moves.length
				)
			: 0;

	function choose(depth: number, place: number) {
		chosen = { depth, place: Math.min(place, rings[depth - 1].moves.length - 1) };
	}

	function showFailure() {
		choose(rings.length, verdict!.failure!.place);
	}

	// What it shows by itself ------------------------------------------------------

	/** ms to take in the whole disc, and then the failure. */
	const WHOLE = 3_200;
	const BROKEN = 5_200;
	let turn = 0;

	/** The next part of the show, once the last one has come to its verdict. */
	function goOn() {
		clearTimeout(turn);
		if (!showing || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		if (question.rules.names) turn = window.setTimeout(() => (question.rules.names = false), WHOLE);
		else
			turn = window.setTimeout(() => {
				showing = false;
				question.rules.names = true;
			}, BROKEN);
	}
	function takeOver() {
		clearTimeout(turn);
		showing = false;
	}

	onMount(() => {
		desk = createDesk<Question, News>(
			() =>
				new Worker(new URL('$lib/engine/crdt/check.worker.ts', import.meta.url), {
					type: 'module'
				}),
			async () => check,
			{
				news(news) {
					if (news.type === 'working') return void (soFar = news.states);
					if (news.type === 'ring') return void (rings = [...rings, news]);
					verdict = news;
					thread = desk!.thread === 'worker' ? 'Web Worker' : 'Main';
					if (news.failure) showFailure();
					else choose(rings.length, Math.floor(rings[rings.length - 1].moves.length * 0.38));
					spoken = `${finding} ${why || note}`;
					goOn();
				},
				failed: (reason) => (spoken = failed = `The search stopped: ${reason}`)
			}
		);
		return () => {
			clearTimeout(turn);
			desk?.destroy();
		};
	});

	$effect(() => {
		const next = $state.snapshot(question);
		untrack(() => {
			asking = next;
			rings = [];
			verdict = chosen = null;
			spoken = failed = '';
			soFar = 1;
			desk?.start(next);
		});
	});
	// What they depend on comes first: the tree itself is no state, and may not be there yet.
	$effect(() => {
		const now = rings;
		tree?.show(now);
	});
	$effect(() => {
		const [places, broken] = [way?.places ?? [], !!verdict?.failure];
		tree?.light(places, broken);
	});

	const run: Attachment<HTMLCanvasElement> = (canvas) =>
		untrack(() => {
			const stop = mountScene(
				canvas,
				() =>
					createTree(canvas, {
						onInks: (inks) => (colours = inks),
						onPick: choose
					}),
				{
					start(scene) {
						blank = '';
						tree = scene;
						scene.show(rings);
						scene.light(way?.places ?? [], !!verdict?.failure);
					},
					lost() {
						tree = null;
						blank = 'The browser took the graphics context away. The picture returns when it does.';
					},
					fail: (reason) => (blank = `No picture here: ${reason}`)
				}
			);
			return () => {
				stop();
				tree = null;
				blank = '';
			};
		});
</script>

<div {@attach onVisitor(takeOver)}>
	<Instrument
		label="Every order in which messages can arrive"
		hudLeft={plural(verdict ? states : Math.max(states, soFar), 'state')}
		hudRight={!verdict
			? 'Searching'
			: verdict.failure
				? 'Goes wrong'
				: verdict.complete
					? 'All sound'
					: 'Sound so far'}
		aspect="16 / 10"
		grows
		onreset={() => (question = copyOf(ASKED))}
		resetDisabled={isAsked}
	>
		{#snippet stage()}
			<div class="orders">
				<div class="tree">
					<canvas {@attach run} aria-hidden="true"></canvas>
					{#if blank}<p class="blank" role="status">{blank}</p>{/if}
				</div>
				<Account
					{asking}
					finding={failed || finding}
					notes={[note, why].filter(Boolean)}
					told={told?.told ?? null}
					colours={blank ? null : colours}
					broken={!!verdict?.failure}
					onfailure={verdict?.failure && !fault ? showFailure : undefined}
				/>
			</div>
			<p class="sr-only" aria-live="polite">{spoken}</p>
		{/snippet}

		{#snippet controls()}
			{@render picker()}
			<div>
				<p class="field-label">Rules</p>
				<p class="hint">Take one away to see what it is for.</p>
				<div class="rules">
					<Toggle id="sg-learn" label={RULE_NAMES.learn} bind:checked={question.rules.learn} />
					<Toggle id="sg-names" label={RULE_NAMES.names} bind:checked={question.rules.names} />
					<Toggle id="sg-marks" label={RULE_NAMES.marks} bind:checked={question.rules.marks} />
				</div>
			</div>
			<Range
				id="sg-depth"
				label="Look at move"
				min={1}
				max={Math.max(2, rings.length)}
				step={1}
				format={(v) => `${v} of ${rings.length}`}
				bind:value={() => chosen?.depth ?? 1, (depth) => verdict && choose(depth, share(depth))}
			/>
			<Range
				id="sg-place"
				label="State after it"
				min={1}
				max={chosen ? Math.max(2, rings[chosen.depth - 1].moves.length) : 2}
				step={1}
				format={(v) => `${number(v)} of ${number(chosen ? rings[chosen.depth - 1].moves.length : 1)}`}
				bind:value={() => (chosen?.place ?? 0) + 1, (place) => chosen && choose(chosen.depth, place - 1)}
			/>
			<Range id="sg-replicas" label="Replicas" min={2} max={3} step={1} format={String} bind:value={question.replicas} />
			<Range id="sg-writes" label="Writes" min={1} max={4} step={1} format={String} bind:value={question.writes} />
			<Range
				id="sg-times"
				label="Times a clock can say"
				min={1}
				max={3}
				step={1}
				format={String}
				bind:value={question.times}
			/>
			<Range
				id="sg-copies"
				label="Arrivals per message"
				min={1}
				max={2}
				step={1}
				format={(v) => (v === 1 ? 'once' : 'up to twice')}
				bind:value={question.copies}
			/>
		{/snippet}

		{#snippet telemetry()}
			<dl>
				<div><dt>States</dt><dd>{number(states)}</dd></div>
				<div><dt>{verdict?.complete ? 'Longest' : 'Reached'}</dt><dd>{plural(rings.length, 'move')}</dd></div>
				<div><dt>Moves tried</dt><dd>{verdict ? number(verdict.tried) : '--'}</dd></div>
				<!-- What the search would have had to try if it forgot where it had been. Counted, not walked. -->
				<div><dt>Without memory</dt><dd>{verdict ? size(verdict.schedules) : '--'}</dd></div>
				<div><dt>Search time</dt><dd>{verdict ? `${number(Math.round(verdict.took))} ms` : '--'}</dd></div>
				<div><dt>Saved</dt><dd>{verdict ? `${number(Math.round(verdict.schedules / verdict.tried))} ×` : '--'}</dd></div>
				<div><dt>Thread</dt><dd>{thread}</dd></div>
				<div><dt>Played live</dt><dd>{agrees === null ? '--' : agrees ? 'Same end' : 'Differs'}</dd></div>
			</dl>
		{/snippet}
	</Instrument>
</div>

<style>
	/* The disc is as high as the stage, and the account of it stands beside. */
	.orders {
		--high: min(62.5cqi, max(26rem, calc(100svh - 17rem)));
		display: grid;
		grid-template-columns: var(--high) minmax(0, 1fr);
		min-height: var(--high);
	}

	.tree {
		position: relative;
		align-self: center;
		aspect-ratio: 1;
	}

	.tree canvas {
		touch-action: pan-y;
	}

	.blank {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		padding: var(--space-6);
		color: var(--fg-2);
		font-size: var(--text-small);
		text-align: center;
	}

	/* The schedule needs its width, so the disc gives way first, and then goes on top. */
	@container (max-width: 54rem) {
		.orders {
			grid-template-columns: minmax(0, 1fr) 21rem;
		}
	}

	@container (max-width: 42rem) {
		.orders {
			grid-template-columns: minmax(0, 1fr);
		}

		/* Clear of the readouts. */
		.tree {
			margin-top: 2.25rem;
		}
	}

	.rules {
		display: grid;
		gap: var(--space-3);
	}

	.hint {
		margin: 0 0 var(--space-3);
		color: var(--fg-3);
		font-size: 0.8125rem;
		line-height: 1.45;
	}

	.field-label {
		margin-bottom: var(--space-3);
		font-size: var(--text-small);
		font-weight: 520;
	}
</style>
