<!--
	Life: Conway's rule forwards takes a line to write down. Backwards it is a
	search: the page looks for a pattern that becomes the word, then for one that
	becomes that, and runs the oldest forwards to see the word come. Or it grows
	a pattern that nothing can become, and proves it.
-->
<script lang="ts">
	import { type Snippet, untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { mountScene } from '$lib/engine/gl';
	import {
		AHEAD,
		createLifeScene,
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
	import { forgetWord } from '../word';

	let { picker }: { picker: Snippet } = $props();

	let unsupported = $state<string | null>(null);
	let paused = $state(false);
	let fps = $state(0);

	const defaults: LifeParams = { word: 'LIGHT', far: 4, eden: false, time: 0, turn: 29 };
	const words = ['LIGHT', 'ALIVE', 'HELLO', 'MK.01', '빛'];
	let params = $state<LifeParams>({ ...defaults });
	let status = $state<LifeStatus | null>(null);
	let scene: LifeScene | null = null;
	/** The clock, for the slider: the scene moves its own copy sixty times a second. */
	let time = $state(0);
	let turn = $state(defaults.turn);

	const run: Attachment<HTMLCanvasElement> = (canvas) =>
		untrack(() => {
			const stop = mountScene<LifeScene>(
				canvas,
				() =>
					(scene = createLifeScene(canvas, params, {
						onStatus: (s) => (status = s),
						onStats: (f) => (fps = f),
						onTime: () => ([time, turn] = [params.time, params.turn])
					})),
				{
					// Not at once: the address may have another word.
					start: () => {
						paused = false;
						later();
					},
					lost: () => {
						scene = null;
						if (status) status = { ...status, running: false };
						paused = true;
						fps = 0;
					},
					fail: (reason) => (unsupported = reason)
				}
			);
			return () => {
				stop();
				scene = null;
			};
		});

	// Debounced: every new word is a new search.
	let timer = 0;
	const later = (delay = 0) => {
		clearTimeout(timer);
		timer = window.setTimeout(() => scene?.seek(), delay);
	};
	$effect(() => () => clearTimeout(timer));
	function take(word: string, delay: number) {
		if (params.eden) say({ life: '' });
		Object.assign(params, { word, eden: false, far: defaults.far });
		later(delay);
	}
	function plant() {
		say({ life: 'eden' });
		if (params.eden) return;
		params.eden = true;
		later();
	}
	// A link can open the garden: /labs/flicker-field#life=eden
	follow((said) => {
		if (said.life === 'eden') plant();
		else if (params.eden) take(params.word, 0);
	});

	const phase = $derived(status?.phase);
	const garden = $derived(params.eden);
	const shown = $derived(phase === 'ready' || phase === 'proven');
	const further = $derived(phase === 'ready' && !!status?.far && !paused);
	const signed = (t: number) => (t < 0 ? `−${-t}` : t > 0 ? `+${t}` : '0');
	const many = (v: number, one: string) => `${v.toLocaleString('en')} ${one}${v === 1 ? '' : 's'}`;
	const readout = $derived.by(() => {
		if (!status) return 'Life';
		if (phase === 'blank') return 'Life / none';
		if (phase === 'failed') return 'Life / not found';
		if (phase === 'looking') return `Looking back / ${status.done} of ${status.plots}`;
		if (phase === 'growing') return `Open ends / ${status.left.toLocaleString('en')}`;
		const now = Math.floor(time);
		if (phase === 'ready' && now === 0) return 'Generation 0 / the word';
		return `Generation ${signed(now)}`;
	});
	const spoken = $derived.by(() => {
		if (unsupported || !status) return '';
		const { word, far, wish, wrong, size } = status;
		if (phase === 'blank') return 'Type a word to look for its past.';
		if (phase === 'failed') return 'The search did not come to an end.';
		if (phase === 'looking') return `Looking for what became “${word}”.`;
		if (phase === 'growing') return 'Growing a pattern that nothing can become.';
		if (phase === 'proving' || phase === 'checking')
			return `No past is left for ${size[0]} by ${size[1]} cells. Proving it a second way.`;
		if (phase === 'proven') return 'Proven: nothing can become this pattern.';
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
	hudRight={fps ? `${fps} fps` : '-- fps'}
	{unsupported}
	{paused}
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
						time = params.time = t;
						scene?.wake();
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
						if (shown) (status?.running ? scene?.pause : scene?.play)?.();
					}}
					aria-disabled={!shown || paused}>{status?.running ? 'Pause' : 'Play'}</button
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
				{#if paused}
					The browser took the picture away. When it comes back, the search begins again.
				{:else if !status || phase === 'blank'}
					Type a word, and the page looks for its past.
				{:else if phase === 'looking'}
					Every letter is a riddle of its own: which cells, one generation earlier, make exactly these
					live and no others? {many(status.conflicts, 'dead end')} so far.
				{:else if phase === 'growing'}
					Twenty-four gardens grow side by side, cell by cell. This is the best so far: its past can
					end in the fewest ways where the next cell goes. At none, nothing can have come before it.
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
					scene?.wake();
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
				onclick={plant}
				aria-disabled={garden || paused}>Grow a garden of Eden</button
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
				<div><dt>Open ends</dt><dd>{status?.left.toLocaleString('en') ?? '--'}</dd></div>
				<div><dt>Steps of the proof</dt><dd>{status?.learned.toLocaleString('en') || '--'}</dd></div>
				<div><dt>Checked</dt><dd>{status?.checked.toLocaleString('en') || '--'}</dd></div>
			{:else}
				<div><dt>Generations back</dt><dd>{status?.far || '--'}</dd></div>
				<div><dt>Alive in the word</dt><dd>{status?.cells || '--'}</dd></div>
				<div><dt>Alive in the oldest</dt><dd>{status?.first || '--'}</dd></div>
				<div><dt>Cells wrong</dt><dd>{phase === 'ready' && status?.far ? status.wrong : '--'}</dd></div>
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

	.note {
		min-height: calc(var(--lines, 1) * 1lh);
		margin-top: var(--space-3);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}
</style>
