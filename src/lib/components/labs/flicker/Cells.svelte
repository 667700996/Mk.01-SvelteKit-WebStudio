<!--
	Cells: the word grows out of one cell for each letter, all following one rule.
	The rule was taught an alphabet beforehand, and is taught your word here if it
	does not know it.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { mountScene } from '$lib/engine/gl';
	import { RULE_SIZE } from '$lib/engine/tissue/rule';
	import {
		createTissueScene,
		LESSONS,
		type TissueParams,
		type TissueScene,
		type TissueStatus,
		type Told
	} from '$lib/engine/tissue/scene';
	import Instrument from '../controls/Instrument.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import WordField from '../controls/WordField.svelte';
	import { putDown } from '../made.svelte';
	import { Stage } from '../stage.svelte';
	import { forgetWord } from '../word';

	let { picker }: { picker: Snippet } = $props();

	const planted: TissueParams = { word: 'LIGHT', told: 'genes' };
	const ways = [
		{ value: 'genes', label: 'Its genes' },
		{ value: 'nothing', label: 'Nothing' },
		{ value: 'drawing', label: 'The drawing' }
	] as const;
	const cellWords = ['LIGHT', 'ALIVE', 'Hello', 'Mk.01', '새싹'];
	let grown = $state<TissueParams>({ ...planted });
	let status = $state<TissueStatus | null>(null);
	let spoken = $state('');

	const lab = new Stage<TissueScene>();
	const run = lab.mount(mountScene, (canvas) =>
		createTissueScene(canvas, grown, {
			onStatus(next) {
				const turned = next.phase !== status?.phase || next.word !== status.word;
				status = next;
				if (turned) spoken = standing(next);
			},
			onStats: (f) => (lab.fps = f)
		})
	);

	const percent = (share: number | null | undefined) =>
		share === null || share === undefined ? '--' : `${(100 * share).toFixed(1)}%`;
	const right = $derived(!!status?.verdict?.right);
	const gone = (off: number | null) => off !== null && Math.abs(off - 1) < 1e-3;
	const many = (count: number, one: string, more: string) => `${count} ${count > 1 ? more : one}`;
	/** What is wrong with it, in words. */
	function flaws({ verdict }: TissueStatus) {
		if (!verdict || verdict.right) return '';
		const said = [
			verdict.lost && `${many(verdict.lost, 'piece is', 'pieces are')} missing`,
			verdict.closed && `${many(verdict.closed, 'opening has', 'openings have')} closed`,
			verdict.filled && `${many(verdict.filled, 'eye has', 'eyes have')} filled up`,
			verdict.stray && `${many(verdict.stray, 'piece', 'pieces')} too many`
		].filter(Boolean);
		return said.length ? `${said.join(', ')}, ` : '';
	}
	function standing(now: TissueStatus) {
		const { phase, word, off, lessons, before, verdict } = now;
		if (phase === 'blank') return 'Type a word to plant.';
		if (phase === 'failed') return `“${word}” did not grow.`;
		if (phase === 'growing') return `Growing “${word}”.`;
		if (phase === 'healing') return 'Cut. Healing.';
		if (phase === 'teaching') return `Teaching the cells “${word}”.`;
		if (gone(off)) return `Nothing of “${word}” is left.`;
		const far = `${percent(off)} off the drawing${lessons ? `, after ${lessons} lessons` : ''}`;
		if (verdict?.right) return `“${word}” is grown, ${far}.`;
		return `“${word}” has not ${before === null ? 'come out' : 'healed'}: ${flaws(now)}${far}.`;
	}
	$effect(() => {
		if (status?.phase === 'grown' && right && grown.told === 'genes')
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
		if (gone(off)) return 'Nothing left';
		const how = before === null ? (right ? 'Grown' : 'Not the word') : right ? 'Healed' : 'Scarred';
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
	function plant(word: string, delay = 0) {
		grown.word = word;
		lab.later(() => lab.scene?.grow(), delay);
	}
	function tell(told: Told) {
		grown.told = told;
		lab.later(() => lab.scene?.grow());
	}
</script>

<Instrument
	label="A word grown from single cells"
	hudLeft={readout}
	hudRight={lab.fps ? `${lab.fps} fps` : '-- fps'}
	unsupported={lab.unsupported}
	paused={lab.paused}
	onreset={() => {
		forgetWord();
		grown.told = planted.told;
		plant(planted.word);
	}}
	resetDisabled={grown.word === planted.word && grown.told === planted.told}
>
	{#snippet stage()}
		<canvas {@attach run} aria-hidden="true"></canvas>
		<p class="sr-only" aria-live="polite">{lab.unsupported ? '' : spoken}</p>
	{/snippet}

	{#snippet controls()}
		{@render picker()}
		<WordField id="ff-word" medium="Cells" value={grown.word} words={cellWords} onword={plant}>
			Each letter begins as one cell, or one for each loose piece of it. All cells follow one rule,
			and none sees further than its eight neighbours.
		</WordField>
		<div>
			<div class="pair">
				<button type="button" class="button button--quiet" onclick={() => lab.scene?.hurt()}>
					Cut a hole
				</button>
				<button type="button" class="button button--quiet" onclick={() => lab.scene?.plant()}>
					Plant it again
				</button>
			</div>
			<p class="note">
				Or drag across the word. It heals from what is left around the cut; a letter that is gone
				altogether stays gone. “Off” is the squared error of all cells, as a share of the drawing.
			</p>
		</div>
		<div>
			<Segmented
				name="ff-told"
				legend="Every cell knows"
				options={ways}
				bind:value={() => grown.told, tell}
			/>
			<p class="note" style:--lines={4}>
				{#if grown.told === 'genes'}
					Eight numbers that stand for its letter. They say nothing of its shape: that is in the rule,
					and the rule is the same for every letter.
				{:else if grown.told === 'nothing'}
					The same rule, but no cell is told which letter it belongs to. This is how much of the word
					lies in the genes.
				{:else}
					No rule is learned. Each cell knows how solid the drawing is in its place, and plain
					diffusion fills it. That is exact, and takes {status?.room.toLocaleString('en') ?? '--'} numbers
					for this word alone.
				{/if}
			</p>
		</div>
		<div>
			<button
				type="button"
				class="button button--quiet wide"
				onclick={() => (teaching ? lab.scene?.stop() : lab.scene?.teach())}
				aria-disabled={!status?.canTeach || status.phase === 'blank' || grown.told !== 'genes'}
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
				{:else if grown.told !== 'genes'}
					Only cells that know their genes can be taught a word.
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
			<div><dt>Frame rate</dt><dd>{lab.fps || '--'} fps</dd></div>
			<div><dt>Off the drawing</dt><dd>{percent(status?.off)}</dd></div>
			<div><dt>Just after the cut</dt><dd>{percent(status?.wound)}</dd></div>
			{#each ways as { value, label } (value)}
				{#if status?.ways[value] !== undefined && Object.keys(status.ways).length > 1}
					<div><dt>Told: {label.toLowerCase()}</dt><dd>{percent(status.ways[value])}</dd></div>
				{/if}
			{/each}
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
