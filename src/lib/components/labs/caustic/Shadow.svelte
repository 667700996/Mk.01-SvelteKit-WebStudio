<!--
	Light around a solid: one thing on a turntable, and up to three words in its shadow. It is the
	largest solid that no word forbids, less whatever the shadows can spare.
-->
<script module lang="ts">
	/** The words that were last on the table. They wait while the light goes through glass. */
	let kept = ['LIGHT', 'SHADE', 'GLASS'];
</script>

<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import { mountScene } from '$lib/engine/gl';
	import {
		ACROSS,
		apart,
		createShadowScene,
		type ShadowParams,
		type ShadowScene,
		type ShadowStatus
	} from '$lib/engine/shadow/scene';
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

	const words = ['LIGHT', 'SUN', 'ONE', 'Mk.01', '빛'];
	/** What goes with a word that was picked from the list. */
	const company: Record<string, [string, string]> = {
		LIGHT: ['SHADE', 'GLASS'],
		SUN: ['MOON', 'STARS'],
		ONE: ['TWO', 'THREE'],
		'Mk.01': ['Mk.02', 'Mk.03'],
		빛: ['어둠', '']
	};
	const defaults: ShadowParams = { words: ['LIGHT', 'SHADE', 'GLASS'], thick: 1, turn: 0 };

	let params = $state<ShadowParams>({ ...defaults, words: [...kept] });
	let status = $state<ShadowStatus | null>(null);

	const lab = new Stage<ShadowScene>({
		start: () => later(),
		lost: () => (status = null)
	});
	const run = lab.mount(mountScene, (canvas) =>
		createShadowScene(canvas, params, {
			onStatus: (s) => (status = s),
			onStats: (f) => (lab.fps = f)
		})
	);

	$effect(() => {
		void params.turn;
		untrack(() => lab.scene?.wake());
	});

	const later = (delay = 0) => lab.later(() => lab.scene?.carve(), delay);
	function take(word: string, delay: number) {
		params.words[0] = word;
		if (!delay && company[word]) [params.words[1], params.words[2]] = company[word];
		later(delay);
	}

	// The other two words go into the address as well, unless they are the ones to be expected.
	follow((said) => {
		if (said.second === undefined && said.third === undefined) return;
		params.words[1] = clip(said.second ?? '', 8);
		params.words[2] = clip(said.third ?? '', 8);
		later();
	});
	$effect(() => {
		const [word, second, third] = (kept = [...params.words]);
		const [one, two] = company[word] ?? company.LIGHT;
		const plain = second === one && third === two;
		const timer = setTimeout(
			() => say(plain ? { second: undefined, third: undefined } : { second, third }),
			250
		);
		return () => clearTimeout(timer);
	});

	/** The words of the solid on the table, which are the old ones while a new one is made. */
	const cast = $derived(status?.shown ?? []);
	const step = $derived(apart(cast.length));
	/** The word on the wall, if the table stands at one. */
	const facing = $derived(cast.findIndex((_, k) => Math.abs(params.turn - k * step) < 1.5));
	const ready = $derived(status?.phase === 'ready');
	const readout = $derived.by(() => {
		if (!status) return 'Shadow';
		if (status.phase === 'blank') return 'Shadow / no word';
		if (status.phase === 'failed') return 'Shadow / not found';
		if (status.phase === 'moving') return `Moving letters / ${status.tried} of ${status.tries}`;
		if (status.phase === 'carving') return 'Carving';
		if (facing < 0) return 'Shadow / between words';
		const lit = lost.find(({ k }) => k === facing)?.lit;
		return `Word ${facing + 1} of ${cast.length} / ${cast[facing]}${lit ? ` / ${whole(lit)} lost` : ''}`;
	});
	const percent = (v: number) => `${(100 * v).toFixed(1)}%`;
	const whole = (v: number) => `${(100 * v).toFixed(0)}%`;
	/** A hole that is a larger share of a word than this can be seen on the wall. */
	const SEEN = 0.04;
	/** The words that are not all there, and how much of each stays lit. */
	const lost = $derived(
		(ready && status?.shadows ? status.shadows : []).flatMap(({ lit }, k) =>
			lit > SEEN ? [{ k, lit }] : []
		)
	);
	const losses = $derived(
		lost.length
			? `${lost.map(({ k, lit }) => `${whole(lit)} of “${cast[k]}”`).join(', ')} stays lit: the words forbid each other that much.`
			: ''
	);
	/** The words that stand between posts. */
	const held = $derived(cast.filter((_, k) => status?.facts?.posts[k]));
	const cells = (v?: number) => (v === undefined ? '--' : `${v.toLocaleString('en')} cells`);
	const spoken = $derived.by(() => {
		if (lab.unsupported || !status) return '';
		const named = status.words.map((word) => `“${word}”`).join(', ');
		if (status.phase === 'blank') return 'Type a word for the shadow.';
		if (status.phase === 'failed') return `No solid was found for ${named}.`;
		if (status.phase === 'moving') return `Moving the letters of ${named} until they agree.`;
		if (status.phase === 'carving') return `Carving a solid for ${named}.`;
		return `The solid for ${named} is ready.${losses && ` ${losses}`}`;
	});
	$effect(() => {
		const shadow = ready && status?.shadows?.[0];
		if (shadow)
			putDown(
				'Shadow',
				cast[0],
				`${percent(1 - shadow.lit)} of the word dark, and ${percent(shadow.spilt)} of as much beside it${cast.length > 1 ? `. One of ${cast.length} words in the solid` : ''}`
			);
	});
	const worst = $derived(Math.max(0, ...(status?.facts?.missed ?? [0])));
	const isDefault = $derived(
		params.thick === defaults.thick && params.words.join('|') === defaults.words.join('|')
	);

	function saveSolid() {
		const solid = ready && lab.scene?.stl();
		if (solid) save(solid, 'model/stl', 'mk01-shadow.stl');
	}
</script>

<Instrument
	label="A solid on a turntable, and its shadow on a wall"
	hudLeft={readout}
	hudRight={lab.fps ? `${lab.fps} fps` : '-- fps'}
	unsupported={lab.unsupported}
	paused={lab.paused}
	onreset={() => {
		forgetWord();
		Object.assign(params, defaults, { words: [...defaults.words] });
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
		<WordField id="sh-word" medium="Shadow" value={params.words[0]} {words} onword={take}>
			One solid. Turn it, and its shadow is another word.
		</WordField>
		<div class="others">
			{#each [1, 2] as k (k)}
				<label for="sh-word-{k + 1}">
					<span>{k === 1 ? 'Second word' : 'Third word'}</span>
					<WordInput
						id="sh-word-{k + 1}"
						value={params.words[k]}
						small
						ontyped={(word) => {
							params.words[k] = word;
							later(250);
						}}
					/>
				</label>
			{/each}
		</div>
		<div>
			<Range
				id="sh-turn"
				label="Turntable"
				bind:value={params.turn}
				min={0}
				max={180}
				step={0.5}
				format={(v) => `${v.toFixed(0)}°`}
			/>
			<div class="stops" role="group" aria-label="Turn it to">
				{#each cast as word, k (k)}
					<Chip pressed={facing === k} onclick={() => lab.scene?.show(k)}>{word}</Chip>
				{/each}
			</div>
		</div>
		<Range
			id="sh-thick"
			label="Thickness"
			bind:value={
				() => params.thick,
				(thick) => {
					params.thick = thick;
					later(250);
				}
			}
			min={0.6}
			max={3}
			step={0.2}
			format={(v) => `${(2 * v).toFixed(1)} mm`}
		/>
		<div>
			<div class="actions">
				<button
					type="button"
					class="button button--quiet"
					onclick={() => (status?.turning ? lab.scene?.halt() : lab.scene?.parade())}
					aria-disabled={!cast.length}>{status?.turning ? 'Stop turning' : 'Turn it round'}</button
				>
				<button
					type="button"
					class="button button--quiet"
					onclick={saveSolid}
					aria-disabled={!ready}>Save as STL</button
				>
			</div>
			<p class="note">
				One piece, {ACROSS} mm wide, made for level light from far off: a low sun, or a small lamp a
				few metres away.
			</p>
			{#if losses || held.length}
				<p class="note">
					{#if losses}<strong>{losses}</strong>{/if}
					{#if held.length}
						Two posts stand beside {held.map((word) => `“${word}”`).join(', ')}, which leaves
						heights empty where the others need something to stand on.
					{/if}
				</p>
			{/if}
			<p class="note check">
				{#if status?.shadows}
					Its triangles were laid over the words. Dark: {status.shadows
						.map(({ lit }, k) => `${percent(1 - lit)} of ${cast[k]}`)
						.join(', ')}. Dark beside them: {status.shadows
						.map(({ spilt }) => percent(spilt))
						.join(', ')} of as much ink.
					{#if worst > 0.0005}
						With the letters where they stand now, the words forbid each other up to {percent(
							worst
						)} of a word.
					{:else}
						The words do not get in each other’s way.
					{/if}
					{#if status.plain}
						{@const { cells: weight, loose, fallen } = status.plain}
						The plain way, cutting the words out of one block as they are, leaves {weight.toLocaleString(
							'en'
						)} cells{loose ? ` and ${loose} loose pieces in the air. Once those have fallen,` : ':'}
						{fallen.map(({ lit }) => percent(1 - lit)).join(', ')} are dark.
					{/if}
				{:else}
					Every finished solid is checked by casting its shadows once more.
				{/if}
			</p>
		</div>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Largest solid</dt><dd>{cells(status?.facts?.largest)}</dd></div>
			<div><dt>This one</dt><dd>{cells(status?.facts?.cells)}</dd></div>
			<div><dt>Its bone</dt><dd>{cells(status?.facts?.lightest)}</dd></div>
			<div><dt>Never under</dt><dd>{cells(status?.facts?.floor)}</dd></div>
			<div><dt>Bridges</dt><dd>{status?.facts?.bridges ?? '--'}</dd></div>
			<div>
				<dt>Found in</dt><dd>{status?.facts ? `${(status.took / 1000).toFixed(1)} s` : '--'}</dd>
			</div>
		</dl>
	{/snippet}
</Instrument>

<style>
	canvas {
		touch-action: pan-y;
	}

	.others {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-3);
	}

	.others span {
		display: block;
		margin-bottom: var(--space-2);
		font-size: var(--text-small);
		font-weight: 520;
	}

	.stops {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		min-height: 1.75rem;
		margin-top: var(--space-3);
	}

	.button[aria-disabled='true'] {
		opacity: 0.4;
		cursor: default;
	}

	.actions {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(6rem, auto));
		gap: var(--space-2);
	}

	.check {
		min-height: 10lh;
	}

	strong {
		color: var(--fg);
		font-weight: 560;
	}
</style>
