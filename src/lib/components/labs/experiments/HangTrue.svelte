<!--
	Hang True — a word of soft gel, cast wrong on purpose: its own weight pulls it into the letters.
	Polarised light shows where the weight is.
-->
<script lang="ts">
	import { mountScene } from '$lib/engine/gl';
	import {
		createGelScene,
		type GelParams,
		type GelScene,
		type GelStatus,
		KPA_EACH
	} from '$lib/engine/soft/scene';
	import Chip from '../controls/Chip.svelte';
	import Handles from '../controls/Handles.svelte';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import WordField from '../controls/WordField.svelte';
	import { putDown } from '../made.svelte';
	import { save } from '../save';
	import { Stage } from '../stage.svelte';
	import { forgetWord } from '../word';

	/** In m/s². */
	const PLACES: [name: string, gravity: number][] = [
		['No weight', 0],
		['Moon', 1.6],
		['Mars', 3.7],
		['Earth', 9.8],
		['Jupiter', 24.8]
	];
	const EARTH = 9.8;
	const defaults: GelParams = { word: 'JELLY', kPa: 24, gravity: EARTH, plain: false, straight: false };
	const words = ['JELLY', 'WOBBLY', 'DROP', 'KNOT', '그네', '무게'];
	let params = $state<GelParams>({ ...defaults });
	let status = $state<GelStatus | null>(null);
	/** Counts the moves, so that the handles go along. */
	let moves = $state(0);
	let latest = $state(0);

	const lab = new Stage<GelScene>({
		start: () => later(),
		lost: () => (status = null)
	});
	const run = lab.mount(mountScene, (canvas) =>
		createGelScene(canvas, params, {
			onStatus: (s) => (status = s),
			onStats: (f) => (lab.fps = f),
			onMove: () => (moves += 1)
		})
	);
	const later = (delay = 0) => {
		kept = '';
		lab.later(() => lab.scene?.cast(), delay);
	};

	const phase = $derived(status?.phase);
	const ready = $derived(phase === 'hanging' && !lab.paused);
	const places = $derived.by(() => {
		void [moves, status];
		return lab.scene?.places() ?? [];
	});

	// By the keyboard: a tug, and then it swings.
	const TUG = 46;
	let tug = 0;
	function pull(piece: number, [x, y]: readonly [number, number], far: boolean) {
		const [left, top] = places[piece] ?? [0, 0];
		const long = far ? 2 * TUG : TUG;
		lab.scene?.take(piece, [left + long * x, top - long * y]);
		clearTimeout(tug);
		tug = window.setTimeout(() => lab.scene?.take(piece, null), 320);
	}
	$effect(() => () => clearTimeout(tug));

	// What there is to say --------------------------------------------------------------

	const mm = (v: number) => (v < 9.95 ? v.toFixed(1) : Math.round(v).toString());
	const stiff = (kPa: number) => (kPa < 1000 ? `${Math.round(kPa)} kPa` : `${(kPa / 1000).toFixed(1)} MPa`);
	const where = (gravity: number) => {
		const place = PLACES.find(([, g]) => Math.abs(g - gravity) < 0.05);
		return `${gravity.toFixed(1)} m/s²${place ? `, ${place[0]}` : ''}`;
	};
	/** As one says it: each once, and "and" before the last. */
	const list = (all: string[]) => {
		const names = [...new Set(all)];
		return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
	};

	const letters = $derived(status?.letters ?? []);
	const lost = $derived(letters.filter(({ kPa }) => kPa === null));
	/** Letters that would have to go through themselves in the gel that was asked for. */
	const firmer = $derived([
		...new Map(
			letters
				.filter(({ kPa }) => kPa !== null && kPa > params.kPa * 1.01)
				.map(({ name, kPa }) => [name, stiff(kPa!)])
		)
	]);
	/** One of those has several parts, and each of them its own gel. */
	const parted = $derived(
		firmer.some(([name]) => {
			const at = status!.places.filter((_, i) => status!.names[i] === name);
			return new Set(at).size < at.length;
		})
	);
	const farthest = $derived(
		letters.reduce((most, letter) => (letter.moved > most.moved ? letter : most), {
			name: '',
			kPa: null,
			moved: 0
		} as GelStatus['letters'][number])
	);
	const atHome = $derived(params.gravity === EARTH && !params.plain);
	const readout = $derived.by(() => {
		if (!status || phase === 'blank') return 'Gel / none';
		if (phase === 'failed' || phase === 'none') return 'No moulds';
		if (phase === 'casting') return `Casting / ${status.all - status.left} of ${status.all}`;
		return `${mm(status.off)} mm off / ${status.stuck ? 'caught' : status.still ? 'still' : 'swinging'}`;
	});
	const spoken = $derived.by(() => {
		if (lab.unsupported || !status) return '';
		if (phase === 'blank') return 'Type a word to cast it.';
		if (phase === 'casting') return `Looking for the moulds of “${status.word}”.`;
		if (phase === 'failed') return 'The moulds could not be worked out.';
		if (phase === 'none') return `No mould was found for “${status.word}”.`;
		if (!status.still) return '';
		if (status.stuck) return `“${status.word}” is caught, ${mm(status.off)} millimetres off at most.`;
		return `“${status.word}” hangs still, ${mm(status.off)} millimetres off at most.`;
	});
	$effect(() => {
		if (ready && status!.still && !status!.stuck && atHome && !lost.length && status!.off < 0.1)
			putDown(
				'Gel',
				status!.word,
				`Cast up to ${mm(farthest.moved)} mm off, and its own weight pulls it into the word`
			);
	});

	function take(word: string, delay: number) {
		params.word = word;
		later(delay);
	}
	const pieceOf = $derived(Math.min(latest, Math.max(0, places.length - 1)));
	/** Its letter, which one if the word has several of them, and which part if it has more than one. */
	const partOf = $derived.by(() => {
		const { names = [], places: at = [] } = status ?? {};
		const own = at.flatMap((place, i) => (place === at[pieceOf] ? [i] : []));
		const again = names.some((name, i) => name === names[pieceOf] && at[i] !== at[pieceOf]);
		return [
			names[pieceOf],
			...(again ? [`letter ${at[pieceOf]}`] : []),
			...(own.length > 1 ? [`part ${own.indexOf(pieceOf) + 1} of ${own.length}`] : [])
		].join(', ');
	});

	let saving = $state(false);
	let kept = $state('');
	async function keep() {
		if (!ready || saving) return;
		const [name, part] = [`${status!.word}-${pieceOf + 1}`, partOf];
		[saving, kept] = [true, ''];
		const made = await lab.scene?.mould(pieceOf);
		saving = false;
		kept = made ? `Saved ${part}, for a gel of ${stiff(made.kPa)}.` : `For ${part} that came to nothing.`;
		if (made) save(made.file, 'model/stl', `${name}-mould-${Math.round(made.kPa)}kPa.stl`);
	}
</script>

<Instrument
	label="A word of soft gel that hangs from a rail, between two polarisers"
	hudLeft={readout}
	hudRight={lab.fps ? `${lab.fps} fps` : '-- fps'}
	unsupported={lab.unsupported}
	paused={lab.paused}
	onreset={() => {
		forgetWord();
		Object.assign(params, defaults);
		later();
	}}
	resetDisabled={params.word === defaults.word &&
		params.kPa === defaults.kPa &&
		params.gravity === defaults.gravity &&
		!params.plain &&
		!params.straight}
>
	{#snippet stage()}
		<canvas {@attach run} aria-hidden="true"></canvas>
		<Handles
			{places}
			bind:latest
			describedby="ht-hands"
			name={(i) => `${status?.names[i]}, piece ${i + 1} of ${places.length}`}
			mark={none}
			onpull={(i, to) => lab.scene?.take(i, to)}
			onstep={pull}
			onlet={() => lab.scene?.take(latest, null)}
			onsize={() => (moves += 1)}
		/>
		<p class="sr-only" aria-live="polite">{spoken}</p>
	{/snippet}

	{#snippet controls()}
		<WordField id="ht-word" medium="Gel" value={params.word} {words} onword={take}>
			Every letter hangs by its top, and each part of it that stands alone by its own.
		</WordField>
		<Range
			id="ht-stiff"
			label="Stiffness, at least"
			bind:value={
				() => params.kPa,
				(kPa) => {
					params.kPa = kPa;
					later(160);
				}
			}
			min={12}
			max={200}
			step={4}
			format={stiff}
		/>
		<div>
			<Range
				id="ht-gravity"
				label="Gravity"
				bind:value={
					() => params.gravity,
					(gravity) => {
						params.gravity = gravity;
						lab.scene?.pull();
					}
				}
				min={0}
				max={25}
				step={0.1}
				format={where}
			/>
			<div class="places" role="group" aria-label="Places">
				{#each PLACES as [name, gravity] (name)}
					<Chip
						pressed={params.gravity === gravity}
						onclick={() => {
							params.gravity = gravity;
							lab.scene?.pull();
						}}>{name}</Chip
					>
				{/each}
			</div>
		</div>
		<Segmented
			name="ht-cast"
			legend="The mould is made"
			options={[
				{ value: 'true', label: 'To hang true' },
				{ value: 'plain', label: 'As it reads' }
			]}
			bind:value={
				() => (params.plain ? 'plain' : 'true'),
				(how) => {
					params.plain = how === 'plain';
					lab.scene?.drop();
				}
			}
		/>
		<Segmented
			name="ht-light"
			legend="Polarisers"
			options={[
				{ value: 'round', label: 'Round' },
				{ value: 'straight', label: 'Straight' }
			]}
			bind:value={
				() => (params.straight ? 'straight' : 'round'),
				(how) => {
					params.straight = how === 'straight';
					lab.scene?.light();
				}
			}
		/>
		<div>
			<div class="actions">
				<button
					type="button"
					class="button button--quiet"
					onclick={() => lab.scene?.drop()}
					aria-disabled={!ready}>Let go again</button
				>
				<button
					type="button"
					class="button button--quiet"
					onclick={keep}
					aria-disabled={!ready || saving}
					>{saving ? 'Working it out' : `Save mould${ready ? ` of ${partOf}` : ''}`}</button
				>
			</div>
			<p class="note" style:--lines={7}>
				{#if lab.paused}
					The browser took the picture away. When it comes back, the letters are cast again.
				{:else if !status || phase === 'blank'}
					Type a word, and the page works out how to cast it.
				{:else if phase === 'failed'}
					The moulds could not be worked out. Another word, or a stiffer gel, may do.
				{:else if phase === 'none'}
					For {list(lost.map(({ name }) => name))} no mould was found. Another word may do.
				{:else if phase === 'casting'}
					For each letter the page looks for another shape: the one that its own weight will pull into
					the letter.
				{:else}
					{#if status.stuck}
						A letter got caught on the way, and the page does not know how it goes on. Let go again, or
						try a firmer gel.
					{/if}
					{#if lost.length}
						A part of {list(lost.map(({ name }) => name))} is missing, as no mould was found for it.
					{/if}
					{#if params.plain}
						Every letter was cast as it reads, and the weight does the rest.
					{:else if farthest.moved}
						The mould of {farthest.name} is up to {mm(farthest.moved)} mm away from the letter.
					{/if}
					{#if firmer.length}
						In so soft a gel {list(firmer.map(([name]) => name))} would fall over, or go
						through {firmer.length > 1 ? 'themselves' : 'itself'} in {params.plain
							? 'the mould that hangs true'
							: 'the mould'}. It is firmer there{parted ? ', or a part of it is' : ''}: {list(
							firmer.map(([name, much]) => (letters.length > 1 ? `${much} for ${name}` : much))
						)}.
					{/if}
					{#if params.gravity !== EARTH && !params.plain}
						It was cast for Earth, and only there does it read right.
					{/if}
					{#if status.leaning.length}
						In truth {list([...status.leaning])} would turn aside here and fall over. This page keeps every
						letter in its plane.
					{/if}
					Each time the colours come round again, the pull is stronger by about {KPA_EACH.toFixed(1)} kPa. {params.straight
						? 'The bands without any are where it runs aslant.'
						: ''}
				{/if}
			</p>
			<p class="note" id="ht-hands">Pull at a letter, or move it with the arrow keys.</p>
			<p class="note" aria-live="polite">
				{kept ||
					'The file has both halves of a mould, for what was touched last. Here coarse triangles put some letters a few millimetres off, so it is worked out once more with fine ones.'}
			</p>
		</div>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Off the word</dt><dd>{ready ? `${mm(status!.off)} mm` : '--'}</dd></div>
			<div><dt>Mould off by</dt><dd>{ready ? `${mm(farthest.moved)} mm` : '--'}</dd></div>
			<div><dt>On the rail</dt><dd>{ready ? `${status!.weight.toFixed(1)} N` : '--'}</dd></div>
			<div>
				<dt>Time runs</dt>
				<dd>{ready && status!.pace ? `${Math.round(100 * status!.pace)} %` : '--'}</dd>
			</div>
			<div><dt>Moulds found in</dt><dd>{ready ? `${(status!.took / 1000).toFixed(1)} s` : '--'}</dd></div>
		</dl>
	{/snippet}
</Instrument>

{#snippet none()}{/snippet}

<style>
	canvas {
		touch-action: pan-y;
	}

	.places {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		margin-top: var(--space-2);
	}

	.actions {
		display: grid;
		gap: var(--space-2);
	}

	.button[aria-disabled='true'] {
		opacity: 0.5;
	}
</style>
