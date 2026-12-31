<!--
	Cells: the word grows out of one cell for each letter, all following one rule.
	The rule was taught an alphabet beforehand, and is taught your word here if it
	does not know it.
-->
<script lang="ts">
	import { type Snippet, untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { mountScene } from '$lib/engine/gl';
	import { RULE_SIZE } from '$lib/engine/tissue/rule';
	import {
		createTissueScene,
		LESSONS,
		type TissueScene,
		type TissueStatus
	} from '$lib/engine/tissue/scene';
	import Instrument from '../controls/Instrument.svelte';
	import WordField from '../controls/WordField.svelte';
	import { putDown } from '../made.svelte';
	import { forgetWord } from '../word';

	let { picker }: { picker: Snippet } = $props();

	let unsupported = $state<string | null>(null);
	let paused = $state(false);
	let fps = $state(0);

	const planted = { word: 'LIGHT' };
	const cellWords = ['LIGHT', 'ALIVE', 'Hello', 'Mk.01', '새싹'];
	let grown = $state({ ...planted });
	let tissue: TissueScene | null = null;
	let status = $state<TissueStatus | null>(null);
	let spoken = $state('');

	const runTissue: Attachment<HTMLCanvasElement> = (canvas) =>
		untrack(() => {
			const unmount = mountScene(
				canvas,
				() =>
					createTissueScene(canvas, grown, {
						onStatus(next) {
							const turned = next.phase !== status?.phase || next.word !== status.word;
							status = next;
							if (turned) spoken = standing(next);
						},
						onStats: (f) => (fps = f)
					}),
				{
					start(started) {
						tissue = started;
						paused = false;
					},
					lost() {
						tissue = null;
						paused = true;
						fps = 0;
					},
					fail: (reason) => (unsupported = reason)
				}
			);
			return () => {
				unmount();
				tissue = status = null;
				spoken = '';
			};
		});

	const percent = (share: number | null | undefined) =>
		share === null || share === undefined ? '--' : `${(100 * share).toFixed(1)}%`;
	/** What came of it, if not the word: nothing at all, or something else. */
	const astray = (off: number | null) =>
		off === null || off < 0.5 ? null : Math.abs(off - 1) < 1e-3 ? 'gone' : 'wrong';
	function standing({ phase, word, off, lessons }: TissueStatus) {
		if (phase === 'blank') return 'Type a word to plant.';
		if (phase === 'failed') return `“${word}” did not grow.`;
		if (phase === 'growing') return `Growing “${word}”.`;
		if (phase === 'healing') return 'Cut. Healing.';
		if (phase === 'teaching') return `Teaching the cells “${word}”.`;
		if (astray(off) === 'gone') return `Nothing of “${word}” is left.`;
		if (astray(off)) return `“${word}” did not come out, ${percent(off)} off the drawing.`;
		return `“${word}” is grown, ${percent(off)} off the drawing${lessons ? `, after ${lessons} lessons` : ''}.`;
	}
	$effect(() => {
		if (status?.phase === 'grown' && status.off !== null && !astray(status.off))
			putDown('Cells', status.word, `${percent(status.off)} off the drawing${status.before === null ? '' : ', after healing'}`);
	});
	const readout = $derived.by(() => {
		if (!status) return 'Cells';
		const { phase, age, off, before, lessons } = status;
		if (phase === 'blank') return 'Cells / none';
		if (phase === 'failed') return 'Cells / not grown';
		if (phase === 'growing') return `Growing / step ${age}`;
		if (phase === 'healing') return 'Healing';
		if (phase === 'teaching') return `Teaching / lesson ${lessons}`;
		if (astray(off) === 'gone') return 'Nothing left';
		const how = astray(off) ? 'Astray' : before === null ? 'Grown' : 'Healed';
		return `${how} / ${percent(off)} off`;
	});
	const teaching = $derived(status?.phase === 'teaching');

	/** How the lessons go: across lessons, up how far off, on a logarithmic scale from 1% to 100%. */
	const CURVE = { width: 280, height: 90 };
	const curve = $derived(
		(status?.course ?? [])
			.map((off, i) => {
				const x = ((5 * (i + 1)) / LESSONS) * CURVE.width;
				const y = (-Math.log10(Math.min(1, Math.max(0.01, off))) / 2) * CURVE.height;
				return `${x.toFixed(1)},${y.toFixed(1)}`;
			})
			.join(' ')
	);

	// Debounced: a new word starts again from its seeds.
	let timer = 0;
	const later = (begin: () => void, delay: number) => {
		clearTimeout(timer);
		timer = window.setTimeout(begin, delay);
	};
	$effect(() => () => clearTimeout(timer));
	function plant(word: string, delay = 0) {
		grown.word = word;
		later(() => tissue?.grow(), delay);
	}
</script>

<Instrument
	label="A word grown from single cells"
	hudLeft={readout}
	hudRight={fps ? `${fps} fps` : '-- fps'}
	{unsupported}
	{paused}
	onreset={() => {
		forgetWord();
		plant(planted.word);
	}}
	resetDisabled={grown.word === planted.word}
>
	{#snippet stage()}
		<canvas {@attach runTissue} aria-hidden="true"></canvas>
		<p class="sr-only" aria-live="polite">{unsupported ? '' : spoken}</p>
	{/snippet}

	{#snippet controls()}
		{@render picker()}
		<WordField id="ff-word" medium="Cells" value={grown.word} words={cellWords} onword={plant}>
			Each letter begins as one cell, or one for each loose piece of it. All cells follow one rule,
			and none sees further than its eight neighbours.
		</WordField>
		<div>
			<div class="pair">
				<button type="button" class="button button--quiet" onclick={() => tissue?.hurt()}>
					Cut a hole
				</button>
				<button type="button" class="button button--quiet" onclick={() => tissue?.plant()}>
					Plant it again
				</button>
			</div>
			<p class="note">
				Or drag across the word. It heals from what is left around the cut; a letter that is gone
				altogether stays gone. “Off” is the squared error of all cells, as a share of the drawing.
			</p>
		</div>
		<div>
			<button
				type="button"
				class="button button--quiet wide"
				onclick={() => (teaching ? tissue?.stop() : tissue?.teach())}
				aria-disabled={!status?.canTeach || status.phase === 'blank'}
			>
				{teaching ? 'Stop the lessons' : 'Teach it this word'}
			</button>
			<svg viewBox="0 0 {CURVE.width} {CURVE.height}" class="curve" aria-hidden="true">
				{#each [0.5, 1] as share (share)}
					<line x1="0" x2={CURVE.width} y1={share * CURVE.height} y2={share * CURVE.height} />
				{/each}
				<text x="4" y="11">100% off</text>
				<text x="4" y={CURVE.height / 2 - 4}>10%</text>
				<text x="4" y={CURVE.height - 4}>1%</text>
				<polyline points={curve} />
			</svg>
			<p class="note" style:--lines={4}>
				{#if status && !status.canTeach}
					This GPU can grow words, but not teach them.
				{:else if teaching}
					Eight dishes at a time grow the word, and the rule is moved against what they get wrong.
					The word above is planted again as it learns.
				{:else}
					The rule knows A to Z, the digits and . ! ? -. Small letters and all other signs are
					taught here, in this browser, when you type them. So are words too long for letters of
					full size.
				{/if}
			</p>
		</div>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Frame rate</dt><dd>{fps || '--'} fps</dd></div>
			<div><dt>Off the drawing</dt><dd>{percent(status?.off)}</dd></div>
			<div><dt>Just after the cut</dt><dd>{percent(status?.wound)}</dd></div>
			<div>
				<dt>Began as</dt><dd>{status?.seeds ? `${status.seeds} cell${status.seeds > 1 ? 's' : ''}` : '--'}</dd>
			</div>
			<div><dt>Steps since</dt><dd>{status?.age ?? '--'}</dd></div>
			<div><dt>Numbers in the rule</dt><dd>{RULE_SIZE.toLocaleString('en')}</dd></div>
			<div><dt>Lessons in this word</dt><dd>{status?.lessons ?? '--'}</dd></div>
		</dl>
	{/snippet}
</Instrument>

<style>
	/* A finger that moves up or down is on its way through the page. */
	canvas {
		touch-action: pan-y;
	}

	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr));
		gap: var(--space-2);
	}

	.note {
		min-height: calc(var(--lines, 1) * 1lh);
		margin-top: var(--space-3);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.button[aria-disabled='true'] {
		opacity: 0.5;
	}

	.curve {
		display: block;
		width: 100%;
		height: auto;
		margin-top: var(--space-3);
		border: var(--hairline) solid var(--line);
		border-radius: var(--radius-m);
		background: var(--bg-raised);
	}

	.curve line {
		stroke: var(--line);
		stroke-width: 1;
	}

	.curve text {
		fill: var(--fg-3);
		font-family: var(--font-mono);
		font-size: 9px;
	}

	.curve polyline {
		fill: none;
		stroke: var(--accent);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}

	.wide {
		width: 100%;
	}
</style>
