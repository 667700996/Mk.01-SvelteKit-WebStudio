<!--
	Life: Conway's rule forwards takes a line to write down. Backwards it is a
	search: the page looks for a pattern that becomes the word, then for one that
	becomes that, and runs the oldest forwards to see the word come. Or it grows
	a pattern that nothing can become, and proves it.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { mountScene } from '$lib/engine/gl';
	import {
		AHEAD,
		createLifeScene,
		GARDENS,
		type LifeParams,
		type LifeScene,
		type LifeStatus,
		TURN
	} from '$lib/engine/life/scene';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import WordField from '../controls/WordField.svelte';
	import { follow, say } from '../address';
	import { putDown } from '../made.svelte';
	import { Stage } from '../stage.svelte';
	import { forgetWord } from '../word';

	let { picker }: { picker: Snippet } = $props();

	const defaults: LifeParams = { word: 'LIGHT', far: 4, eden: null, time: 0, turn: 29 };
	const words = ['LIGHT', 'ALIVE', 'HELLO', 'MK.01', '빛'];
	let params = $state<LifeParams>({ ...defaults });
	let status = $state<LifeStatus | null>(null);
	/** The clock, for the slider: the scene moves its own copy sixty times a second. */
	let time = $state(0);
	let turn = $state(defaults.turn);

	const lab = new Stage<LifeScene>({
		// Not at once: the address may have another word.
		start: () => later(),
		lost: () => {
			if (status) status = { ...status, running: false };
		}
	});
	const run = lab.mount(mountScene, (canvas) =>
		createLifeScene(canvas, params, {
			onStatus: (s) => (status = s),
			onStats: (f) => (lab.fps = f),
			onTime: () => ([time, turn] = [params.time, params.turn])
		})
	);

	// Debounced: every new word is a new search.
	const later = (delay = 0) => lab.later(() => lab.scene?.seek(), delay);
	function take(word: string, delay: number) {
		if (garden) say({ life: '' });
		Object.assign(params, { word, eden: null, far: defaults.far });
		later(delay);
	}
	/** The first garden of a visit is drawn by lot, and every further one is the next. */
	function plant(number = ((params.eden ?? Math.floor(Math.random() * GARDENS)) + 1) % GARDENS) {
		say({ life: `eden-${number}` });
		if (params.eden === number) return;
		params.eden = number;
		later();
	}
	// A link can open a garden, any or this one: /labs/flicker-field#life=eden, #life=eden-7
	follow((said) => {
		const [, asked] = /^eden(?:-(\d+))?$/.exec(said.life ?? '') ?? [];
		if (asked !== undefined) plant(Number(asked) % GARDENS);
		else if (said.life === 'eden') plant();
		else if (garden) take(params.word, 0);
	});

	const phase = $derived(status?.phase);
	const garden = $derived(params.eden !== null);
	const shown = $derived(phase === 'ready' || phase === 'proven');
	const further = $derived(phase === 'ready' && !!status?.far && !lab.paused);
	const signed = (t: number) => (t < 0 ? `−${-t}` : t > 0 ? `+${t}` : '0');
	const many = (v: number, one: string) => `${v.toLocaleString('en')} ${one}${v === 1 ? '' : 's'}`;
	const readout = $derived.by(() => {
		if (!status) return 'Life';
		if (phase === 'blank') return 'Life / none';
		if (phase === 'failed') return 'Life / not found';
		if (phase === 'looking') return `Looking back / ${status.done} of ${status.plots}`;
		if (phase === 'growing')
			return status.left === null ? 'Growing' : `Open ends / ${status.left.toLocaleString('en')}`;
		const now = Math.floor(time);
		if (phase === 'ready' && now === 0) return 'Generation 0 / the word';
		if (phase === 'proven' && now === 0) return 'Generation 0 / no past';
		return `Generation ${signed(now)}`;
	});
	const spoken = $derived.by(() => {
		if (lab.unsupported || !status) return '';
		const { word, far, wish, wrong, size, none } = status;
		if (phase === 'blank') return 'Type a word to look for its past.';
		if (phase === 'failed') return 'The search did not come to an end.';
		if (phase === 'looking') return `Looking for what became “${word}”.`;
		if (phase === 'growing') return 'Growing a pattern that nothing can become.';
		if (phase === 'proving' || phase === 'checking')
			return `No past is left for ${size[0]} by ${size[1]} cells. Proving it a second way.`;
		if (phase === 'proven') return 'Proven: nothing can become this pattern.';
		if (none) return `Nothing one cell larger becomes “${word}”: every pattern was gone through.`;
		if (!far) return `No pattern was found that becomes “${word}”.`;
		return `${many(far, 'generation')} back${far < wish ? `, ${wish} were asked for` : ''}. Run forwards, the oldest becomes “${word}” with ${many(wrong, 'cell')} wrong.`;
	});
	$effect(() => {
		if (phase === 'ready' && status!.far && !status!.wrong)
			putDown(
				'Life',
				status!.word,
				`A pattern ${many(status!.far, 'generation')} older becomes the word, with no cell wrong`
			);
	});
</script>

<Instrument
	label="A word in the Game of Life, with its past behind it"
	hudLeft={readout}
	hudRight={lab.fps ? `${lab.fps} fps` : '-- fps'}
	unsupported={lab.unsupported}
	paused={lab.paused}
	onreset={() => {
		forgetWord();
		if (garden) say({ life: '' });
		Object.assign(params, defaults);
		turn = defaults.turn;
		later();
	}}
	resetDisabled={params.word === defaults.word && !garden && params.far === defaults.far && turn === defaults.turn}
>
	{#snippet stage()}
		<canvas {@attach run} aria-hidden="true"></canvas>
		<p class="sr-only" aria-live="polite">{spoken}</p>
	{/snippet}

	{#snippet controls()}
		{@render picker()}
		<WordField id="li-word" medium="Life" value={params.word} {words} aside={garden} onword={take}>
			A cell lives on with two or three neighbours, and is born where there are three. What became
			the word under that rule? Small letters are drawn as capitals.
		</WordField>
		<div>
			<Range
				id="li-time"
				label="Generation"
				bind:value={
					() => Math.floor(time),
					(t) => {
						// Taken where it stands, it has to stop as well.
						lab.scene?.pause();
						time = params.time = t;
						lab.scene?.wake();
					}
				}
				min={garden ? 0 : -(status?.far ?? 0)}
				max={AHEAD}
				step={1}
				format={signed}
			/>
			<div class="actions">
				<button
					type="button"
					class="button button--quiet"
					onclick={() => {
						if (shown) (status?.running ? lab.scene?.pause : lab.scene?.play)?.();
					}}
					aria-disabled={!shown || lab.paused}>{status?.running ? 'Pause' : 'Play'}</button
				>
				<button
					type="button"
					class="button button--quiet"
					onclick={() => {
						if (!further) return;
						params.far = status!.far + 1;
						later();
					}}
					aria-disabled={!further}>Further back</button
				>
			</div>
			<p class="note" style:--lines={5}>
				{#if lab.paused}
					The browser took the picture away. When it comes back, the search begins again.
				{:else if !status || phase === 'blank'}
					Type a word, and the page looks for its past.
				{:else if phase === 'looking'}
					Every letter is a riddle of its own: which cells, one generation earlier, make exactly these
					live and no others? {many(status.conflicts, 'dead end')} so far.
				{:else if phase === 'growing'}
					Twenty-four gardens grow side by side, cell by cell. This is the best so far: its past can
					end in the fewest ways where the next cell goes. The fewer, the lower a cell lies, and at
					none nothing can have come before it.
				{:else if phase === 'proving'}
					No past is left for these {status.size[0]} × {status.size[1]} cells, whatever stands around
					them. A solver now looks for one all the same, and writes down each step: {status.learned.toLocaleString(
						'en'
					)} so far.
				{:else if phase === 'checking'}
					The solver found none. Another program goes through its {status.learned.toLocaleString(
						'en'
					)} steps: {status.checked.toLocaleString('en')} so far.
				{:else if phase === 'proven'}
					Nothing can become these {status.size[0]} × {status.size[1]} cells, whatever stands around
					them: a search through all pasts says so, and a proof of {status.learned.toLocaleString('en')} steps
					that a second program has checked. They can only stand at a beginning.
				{:else if status.far}
					The oldest pattern was run forwards {many(status.far, 'generation')}, and became the word
					with {status.wrong || 'no'} cell{status.wrong > 1 ? 's' : ''} wrong. {status.far < status.wish
						? 'One further back was not found. It may be there all the same.'
						: 'Every generation further back is harder to find.'}
				{:else if status.none}
					Every pattern that is one cell larger all round was gone through, and for one letter at least
					none becomes it. There may be a larger one.
				{:else}
					No pattern was found that becomes this one. There may be one all the same.
				{/if}
			</p>
		</div>
		<Range
			id="li-turn"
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
		<div>
			<button
				type="button"
				class="button button--quiet garden"
				onclick={() => !lab.paused && plant()}
				aria-disabled={lab.paused}>{garden ? 'Grow another garden' : 'Grow a garden of Eden'}</button
			>
			<p class="note">
				A pattern that nothing can become, whatever came before. It can only stand at a beginning.
			</p>
		</div>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			{#if garden}
				<div><dt>Size</dt><dd>{status?.size[0] ? status.size.join(' × ') : '--'}</dd></div>
				<div><dt>Alive</dt><dd>{status?.cells || '--'}</dd></div>
				<div><dt>Open ends</dt><dd>{status?.left?.toLocaleString('en') ?? '--'}</dd></div>
				<div><dt>Steps of the proof</dt><dd>{status?.learned.toLocaleString('en') || '--'}</dd></div>
				<div><dt>Checked</dt><dd>{status?.checked.toLocaleString('en') || '--'}</dd></div>
			{:else}
				<div><dt>Generations back</dt><dd>{status?.far || '--'}</dd></div>
				<div><dt>Alive in the word</dt><dd>{status?.cells || '--'}</dd></div>
				<div><dt>Alive in the oldest</dt><dd>{status?.first || '--'}</dd></div>
				<div><dt>Cells wrong</dt><dd>{phase === 'ready' && status?.far ? status.wrong : '--'}</dd></div>
				<div>
					<dt>Patterns that become it</dt>
					<dd>{#if status?.ways}10<sup>{Math.floor(status.ways)}</sup>{:else}--{/if}</dd>
				</div>
				<div><dt>Dead ends</dt><dd>{status?.conflicts.toLocaleString('en') ?? '--'}</dd></div>
			{/if}
			<div><dt>Found in</dt><dd>{shown && status ? `${(status.took / 1000).toFixed(1)} s` : '--'}</dd></div>
		</dl>
	{/snippet}
</Instrument>

<style>
	/* A finger that moves up or down is on its way through the page. */
	canvas {
		touch-action: pan-y;
	}

	.actions {
		display: grid;
		/* Side by side where both have room for their words. */
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr));
		gap: var(--space-2);
		margin-top: var(--space-3);
	}

	.garden {
		width: 100%;
	}

	.button[aria-disabled='true'] {
		opacity: 0.5;
	}
</style>
