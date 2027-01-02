<!--
	Sonic Orbit — sound that can be looked at. Word finds a sound whose picture, time across and
	pitch upwards, is the word. Score plays by itself, for up to 16,384 particles.
-->
<script lang="ts">
	import { createOrbitScene, type OrbitScene } from '$lib/engine/audio/orbit';
	import { missOfLattice, RATE, SOLD } from '$lib/engine/audio/picture';
	import type { RingParams, RingScene, RingStatus } from '$lib/engine/audio/ring';
	import { mountScene } from '$lib/engine/gl';
	import { follow, say } from '../address';
	import { putDown } from '../made.svelte';
	import { save } from '../save';
	import { Player } from '../sonic/player.svelte';
	import { Score } from '../sonic/score.svelte';
	import ScoreControls from '../sonic/ScoreControls.svelte';
	import Sequencer from '../sonic/Sequencer.svelte';
	import { wavOf } from '../sonic/wav';
	import { Stage } from '../stage.svelte';
	import { forgetWord, lastWord } from '../word';
	import Instrument from '../controls/Instrument.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import Toggle from '../controls/Toggle.svelte';
	import WordField from '../controls/WordField.svelte';

	type Show = 'word' | 'score';
	const shows = [
		{ value: 'word', label: 'A word' },
		{ value: 'score', label: 'Score' }
	] as const;
	let show = $state<Show>('word');
	// The lab opens on the word. A link can open the score: /labs/sonic-orbit#sung=no
	follow((said, first) => {
		if (said.sung !== undefined) turnTo(said.sung === 'no' ? 'score' : 'word', false);
		else if (!first) turnTo('word', false);
	});
	function turnTo(next: Show, aloud = true) {
		if (next !== show) player.stop();
		show = next;
		if (aloud) say({ sung: next === 'word' ? '' : 'no', word: lastWord() || undefined });
	}

	const wordDefaults: RingParams & { band: boolean } = { word: 'LIGHT', voice: 'solid', band: false };
	const voices = [
		{ value: 'solid', label: 'Every pitch' },
		{ value: 'note', label: 'One note' }
	] as const;
	const words = ['LIGHT', 'SOUND', 'Mk.01', 'Quartz', '소리'];
	let sung = $state({ ...wordDefaults });
	const withScore = $derived(show === 'score' || sung.band);

	const score = new Score();
	const player = new Player(
		score,
		() => withScore,
		() => orbit.scene?.pulse()
	);

	// The score ------------------------------------------------------------------

	/** Particles on a small screen, and on any other. */
	const PARTICLES = { few: 8192, all: 16384 };
	let particles = $state(0);
	// The music is not on the GPU: it plays on when the context is lost.
	const orbit = new Stage<OrbitScene>();
	const runOrbit = orbit.mount(mountScene, (canvas) =>
		createOrbitScene(canvas, () => player.spectrum(), {
			count: matchMedia('(max-width: 48rem)').matches ? PARTICLES.few : PARTICLES.all,
			onStats: (f, n) => ([orbit.fps, particles] = [f, n])
		})
	);
	const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
	const noteName = (midi: number) => `${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;

	// The word ------------------------------------------------------------------

	let status = $state<RingStatus | null>(null);
	let spoken = $state('');
	/** Milliseconds of searching before it is worth a word: somebody may still be typing. */
	const PATIENCE = 1500;
	let speaking = 0;

	const ring = new Stage<RingScene>({
		gone: () => {
			player.give(null);
			clearTimeout(speaking);
			status = null;
			spoken = '';
		}
	});
	/** The ring is fetched when it is asked for: the score has no use for it. */
	const runRing = ring.fetch(async () => {
		const { createRingScene } = await import('$lib/engine/audio/ring');
		const playing = () => (player.engine?.playing && player.sound ? player.engine : null);
		const create = (canvas: HTMLCanvasElement) =>
			createRingScene(canvas, sung, playing, {
				onStatus(s) {
					const turned = s.phase !== status?.phase || s.word !== status.word || s.voice !== status.voice;
					const heard = s.heard !== null && status?.heard === null;
					status = s;
					if (turned || heard) speak(s);
				},
				onSound: (samples) => player.give(samples),
				onStats: (f) => (ring.fps = f)
			});
		return [mountScene, create];
	}, 'The ring failed to load. Reload the page to try again.');
	const lab = $derived(show === 'word' ? ring : orbit);

	const seek = (next: Partial<typeof sung>, delay = 0) => {
		Object.assign(sung, next);
		ring.later(() => ring.scene?.find(), delay);
	};

	function speak(s: RingStatus) {
		clearTimeout(speaking);
		if (s.phase !== 'finding') spoken = standing(s);
		else speaking = window.setTimeout(() => (spoken = standing(s)), PATIENCE);
	}
	const percent = (share: number | null | undefined) =>
		share === null || share === undefined ? '--' : `${(100 * share).toFixed(1)}%`;
	function standing({ phase, word, painted, miss, heard }: RingStatus) {
		const what = painted ? `the outline of “${word}”` : `“${word}”`;
		if (phase === 'blank') return 'Type a word to sing.';
		if (phase === 'failed') return `No sound was found for ${what}.`;
		if (phase === 'finding') return `Looking for a sound that looks like ${what}.`;
		if (heard !== null) return `Heard ${what}, ${percent(heard)} off the drawing.`;
		return `The sound of ${what} is ready, ${percent(miss)} off the drawing.`;
	}
	/** What the best known pattern of holes leaves of a solid sheet that never ends. */
	const ENDLESS = percent(missOfLattice());
	$effect(() => {
		if (status?.phase !== 'ready' || status.miss === null) return;
		const { word, voice, miss, heard } = status;
		const off = `${percent(heard ?? miss)} off the drawing${heard === null ? '' : ', as heard'}`;
		const limit = `. A solid sheet without an edge would stay ${ENDLESS} off`;
		putDown('Sound', word, off + (voice === 'solid' ? limit : ''));
	});

	/** A sound file any other program can look at, with no more samples than the word needs. */
	function saveSound() {
		if (!player.sound || status?.phase !== 'ready') return;
		const kept = player.sound.filter((_, i) => i % (SOLD / RATE) === 0);
		save(wavOf(kept, RATE), 'audio/wav', 'mk01-word.wav');
	}

	// Both ----------------------------------------------------------------------

	const readout = $derived.by(() => {
		if (show === 'score')
			return player.playing
				? `Bar ${player.bar + 1} · step ${String(player.step + 1).padStart(2, '0')}`
				: 'Silent / idle spectrum';
		if (!status) return 'Word';
		if (status.phase === 'blank') return 'Word / none';
		if (status.phase === 'failed') return 'Word / no sound found';
		if (status.phase === 'finding') return `Finding a sound / ${percent(status.miss)} off`;
		if (player.playing) return 'Lit where it is heard';
		return `${status.painted ? 'Outline' : 'Sound'} found / shown in silence`;
	});

	async function toggle() {
		if (typeof AudioContext === 'undefined') {
			lab.unsupported = 'The Web Audio API is not available in this browser.';
			return;
		}
		if (player.playing) return player.stop();
		await player.start(show === 'word');
		orbit.scene?.pulse();
		ring.scene?.wake();
	}

	const isDefault = $derived(
		score.untouched &&
			(show === 'score' ||
				(sung.word === wordDefaults.word &&
					sung.voice === wordDefaults.voice &&
					sung.band === wordDefaults.band))
	);
	function reset() {
		score.reset();
		if (show === 'score') return;
		forgetWord();
		seek({ ...wordDefaults });
	}
</script>

<Instrument
	label={show === 'word' ? 'A word in its own sound' : 'Audio-reactive particle viewport'}
	hudLeft={readout}
	hudRight={lab.fps ? `${lab.fps} fps` : '-- fps'}
	unsupported={lab.unsupported}
	paused={lab.paused}
	onreset={reset}
	resetDisabled={isDefault}
>
	{#snippet stage()}
		{#if show === 'word'}
			<canvas {@attach runRing} aria-hidden="true"></canvas>
			<p class="sr-only" aria-live="polite">{lab.unsupported ? '' : spoken}</p>
		{:else}
			<canvas {@attach runOrbit} aria-hidden="true"></canvas>
			<p class="sr-only">Particles orbiting in rings that swell with the frequency spectrum of the music.</p>
		{/if}
		<div class="transport">
			<button type="button" class="button" aria-pressed={player.playing} onclick={toggle}>
				<span class="glyph" aria-hidden="true">{player.playing ? '■' : '▶'}</span>
				{player.playing ? 'Stop' : show === 'word' ? 'Sing the word' : 'Play generative score'}
			</button>
		</div>
	{/snippet}

	{#snippet controls()}
		<Segmented name="so-show" legend="Show" options={shows} bind:value={() => show, turnTo} />
		{#if show === 'word'}
			<WordField
				id="so-word"
				medium="Sound"
				value={sung.word}
				{words}
				onword={(word, delay) => seek({ word }, delay)}
			>
				{#if status?.painted}
					An emoji is painted, not written. In ink only its outline is left, and that is what is sung.
				{:else}
					Up to eight letters, sung in three seconds. Across is time, upwards is pitch.
				{/if}
			</WordField>
			<div>
				<Segmented
					name="so-voice"
					legend="Sing it on"
					options={voices}
					bind:value={() => sung.voice, (voice) => seek({ voice })}
				/>
				<p class="note" style:--lines={7}>
					{#if sung.voice === 'solid'}
						No sound can fill a letter: where its picture is even, it has a hole for every cell. The holes
						cost least on triangles, as the whirls in a superconductor stand. Even so a solid sheet without
						an edge would stay {ENDLESS} off. Letters have edges, and end up a little above that or below.
					{:else}
						A single A and its overtones, 3 to 24. The holes fall between them, and the word comes out
						clean.
					{/if}
				</p>
			</div>
			<Toggle id="so-band" label="Score underneath" bind:checked={sung.band} />
			<div>
				<button
					type="button"
					class="button button--quiet"
					onclick={saveSound}
					aria-disabled={status?.phase !== 'ready'}>Save as WAV</button
				>
				<p class="note">Open it in any program that shows spectrograms: the word is in there.</p>
			</div>
		{/if}
		{#if withScore}<ScoreControls {score} />{/if}
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div><dt>Frame rate</dt><dd>{lab.fps || '--'} fps</dd></div>
			{#if show === 'word'}
				<div><dt>Off the drawing</dt><dd>{percent(status?.miss)}</dd></div>
				{#if sung.voice === 'solid'}
					<div><dt>Holes in the ink</dt><dd>{status?.holes ? status.holes.holes.toLocaleString('en') : '--'}</dd></div>
					<div><dt>Cells of ink</dt><dd>{status?.holes ? Math.round(status.holes.cells).toLocaleString('en') : '--'}</dd></div>
				{/if}
				<div><dt>Heard</dt><dd>{sung.band ? 'with the score' : `${percent(status?.heard)} off`}</dd></div>
				<div><dt>Found in</dt><dd>{status?.phase === 'ready' ? `${status.took.toFixed(1)} s` : '--'}</dd></div>
			{:else}
				<div><dt>Last note</dt><dd>{player.note === null ? '--' : noteName(player.note)}</dd></div>
				<div><dt>Output latency</dt><dd>{player.latency === null ? '--' : `${player.latency.toFixed(1)} ms`}</dd></div>
				<div><dt>Sample rate</dt><dd>{player.rate ? `${(player.rate / 1000).toFixed(1)} kHz` : '--'}</dd></div>
				<div><dt>Particles</dt><dd>{particles ? particles.toLocaleString('en') : '--'}</dd></div>
				<div><dt>Draw calls</dt><dd>1 / frame</dd></div>
			{/if}
		</dl>
	{/snippet}
</Instrument>

{#if withScore}<Sequencer {score} step={player.step} />{/if}

<style>
	.transport {
		position: absolute;
		left: 50%;
		bottom: var(--space-5);
		translate: -50% 0;
	}

	.transport .button {
		gap: var(--space-3);
	}

	.note {
		margin-top: var(--space-2);
	}

	.button[aria-disabled='true'] {
		opacity: 0.5;
	}

	canvas {
		touch-action: pan-y;
	}

	.glyph {
		font-size: 0.7em;
	}
</style>
