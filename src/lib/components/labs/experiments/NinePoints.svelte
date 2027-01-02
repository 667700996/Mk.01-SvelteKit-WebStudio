<!--
	Nine Points — a machine of four bars whose pen goes through nine points, the most that four bars
	can take. For every nine there are 1,442 families of machines, most of them only on paper.
-->
<script lang="ts">
	import { mountScene } from '$lib/engine/gl';
	import type { Point } from '$lib/engine/ground/planar';
	import { byLot } from '$lib/engine/linkage/giveway';
	import { BUILT, CLOSE, ROOM } from '$lib/engine/linkage/judge';
	import { ALL, POINTS } from '$lib/engine/linkage/points';
	import {
		ALL_THREE,
		createLinkageScene,
		type LinkageParams,
		type LinkageScene,
		type LinkageStatus
	} from '$lib/engine/linkage/scene';
	import { mulberry32 } from '$lib/engine/random';
	import { follow, say } from '../address';
	import Chip from '../controls/Chip.svelte';
	import Handles from '../controls/Handles.svelte';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import { readFrom, same, written } from '../linkage/address';
	import Funnel from '../linkage/Funnel.svelte';
	import More from '../linkage/More.svelte';
	import { sets } from '../linkage/sets';
	import Verdict from '../linkage/Verdict.svelte';
	import { long, readoutOf, small, spokenOf } from '../linkage/words';
	import { save } from '../save';
	import { Stage } from '../stage.svelte';

	const first = Object.values(sets)[0];
	/** More than is there: the scene takes the best there is. */
	const BEST = BUILT;
	const params = $state<LinkageParams>({ points: [...first], stage: BEST, pick: 0, form: -1, turn: 0 });
	let status = $state<LinkageStatus | null>(null);
	let latest = $state(0);
	/** Whether the point in the hand has gone anywhere. */
	let touched = false;
	/** Goes up when something is somewhere else on the screen. */
	let moved = $state(0);

	const lab = new Stage<LinkageScene>({
		start: () => lab.later(() => lab.scene?.find()),
		lost: () => {
			if (status) status = { ...status, turning: false, giving: null, plain: null };
		}
	});
	const run = lab.mount(mountScene, (canvas) =>
		createLinkageScene(canvas, params, {
			onStatus: (s) => {
				// They were moved by the page, and the address should know where to.
				if (s.gave !== null && s.gave !== status?.gave) say({ points: said(params.points) });
				status = s;
			},
			onStats: (f) => (lab.fps = f),
			onChange: () => (moved += 1)
		})
	);

	// The points --------------------------------------------------------------------------

	/** For the address: nothing if they are those that a visitor begins with. */
	const said = (points: readonly Point[]) => (same(points, first) ? undefined : written(points));
	function put(points: readonly Point[]) {
		params.points = points.map(([x, y]) => [x, y] as const);
		Object.assign(params, { stage: BEST, pick: 0, form: -1, turn: 0 });
		asked = false;
		if (status) status = { ...status, gave: null, stays: false };
		say({ points: said(points) });
		lab.later(() => lab.scene?.find());
	}
	// A link can hold them: /labs/nine-points#points=-58_-20*-30_-19*…
	follow(({ points: text }, first_) => {
		const points = text === undefined ? null : readFrom(text);
		// What cannot be read is not what is on show.
		if (text !== undefined && !points) say({ points: undefined });
		if (points ? !same(points, params.points) : !first_ && !same(first, params.points)) put(points ?? first);
	});

	const held = (v: number, k: number) => Math.min(ROOM[k], Math.max(-ROOM[k], Math.round(v * 2) / 2));
	/** Whether it has gone somewhere else, which it does not if another one is there. */
	function move(i: number, to: Point) {
		const [now, ...others] = [params.points[i], ...params.points.filter((_, k) => k !== i)];
		if (to[0] === now[0] && to[1] === now[1]) return false;
		if (others.some(([u, v]) => Math.hypot(u - to[0], v - to[1]) < CLOSE)) return false;
		params.points = params.points.map((point, k) => (k === i ? to : point));
		Object.assign(params, { pick: 0, form: -1, turn: 0 });
		if (status) status = { ...status, gave: null, stays: false };
		lab.scene?.pull();
		return true;
	}
	/** Somebody has let it go, and all machines are looked for once more. */
	function settle(delay = 0) {
		params.stage = BEST;
		say({ points: said(params.points) });
		lab.later(() => lab.scene?.find(), delay);
	}
	let lot = 0;
	/** Whether the points were taken from a machine that was made up by lot. */
	let drawn = $state<readonly Point[] | null>(null);
	function draw() {
		drawn = byLot(mulberry32(++lot)).points;
		put(drawn);
	}
	const places = $derived.by(() => {
		void moved;
		return params.points.map((point) => lab.scene?.project(point) ?? null);
	});

	// What there is to say ------------------------------------------------------------------

	const phase = $derived(status?.phase);
	const shown = $derived(status?.shown ?? null);
	const counts = $derived(status?.counts ?? [0, 0, 0, 0, 0]);
	const here = $derived(counts[params.stage] ?? 0);
	const form = $derived(shown?.forms[shown.main]);
	/** Nobody can say yet how many there are, and that is not the same as none. */
	const unknown = $derived(phase === 'pulled' || phase === 'counting' || phase === 'failed');
	const steps = $derived(
		['Can exist', 'Meet all nine in one go', 'And in their order', 'And a motor can drive', 'And can be built'].map(
			(label, i) => ({ label, count: unknown ? null : counts[i] })
		)
	);
	const ready = $derived(phase === 'ready' && !!shown && !status?.giving && !lab.paused);
	const readout = $derived(readoutOf(status, params.pick, here));
	const spoken = $derived(lab.unsupported ? '' : spokenOf(status));
	/** Whether somebody has asked for something else than what the page shows by itself. */
	let asked = $state(false);
	const changed = $derived(asked || !same(params.points, first) || !!status?.own || phase === 'counting');

	const choose = (change: Partial<LinkageParams>) => {
		Object.assign(params, { turn: 0 }, change);
		asked = true;
		lab.scene?.pause();
		lab.scene?.choose();
	};
	const next = (by: number) => choose({ pick: (params.pick + by + here) % here, form: -1 });
</script>

<Instrument
	label="A machine of four bars whose pen goes through nine points"
	hudLeft={readout}
	hudRight={lab.fps ? `${lab.fps} fps` : '-- fps'}
	unsupported={lab.unsupported}
	paused={lab.paused}
	onreset={() => {
		latest = 0;
		put(first);
	}}
	resetDisabled={!changed}
>
	{#snippet stage()}
		<canvas {@attach run} aria-hidden="true"></canvas>
		<Handles
			{places}
			bind:latest
			describedby="np-points"
			name={(i) => `Point ${i + 1} of ${POINTS}, ${params.points[i][0]} across and ${params.points[i][1]} up`}
			onpull={(i, to) => {
				const spot = lab.scene?.spot(to);
				if (spot && move(i, [held(spot[0], 0), held(spot[1], 1)])) touched = true;
			}}
			ontake={() => lab.scene?.hold(true)}
			onlet={() => {
				lab.scene?.hold(false);
				if (touched) settle();
				touched = false;
			}}
			onstep={(i, [x, y], far) => {
				// A key moves it one way, and leaves the other number as it is.
				const [u, v] = params.points[i];
				const by = far ? 5 : 1;
				if (move(i, [x ? held(u + by * x, 0) : u, y ? held(v + by * y, 1) : v])) settle(500);
			}}
			onsize={() => (moved += 1)}
		>
			<!-- The scene writes the numbers on the paper, where the machine passes over them. -->
			{#snippet mark()}{/snippet}
		</Handles>
		<p class="sr-only" aria-live="polite">{spoken}</p>
	{/snippet}

	{#snippet controls()}
		<div>
			<p class="field-label">Nine points</p>
			<div class="sets" role="group" aria-label="Points to begin with">
				{#each Object.entries(sets) as [name, points] (name)}
					<Chip pressed={same(points, params.points)} onclick={() => put(points)}>{name}</Chip>
				{/each}
				<Chip pressed={!!drawn && same(drawn, params.points)} onclick={draw}>By lot</Chip>
			</div>
			<p class="note" id="np-points">
				{#if drawn && same(drawn, params.points)}
					A machine was made up by lot, and these points were taken from its path. The search is not told
					which one it was. It has to come upon it again.
				{:else}
					Pull a point, or move it with the arrow keys, and all machines are looked for again. Every path
					is drawn by three different machines, and they are counted as one family.
				{/if}
			</p>
		</div>

		<div>
			<Funnel
				legend="Machines that"
				name="np-stage"
				{steps}
				value={params.stage}
				onchoose={(stage) => choose({ stage, pick: 0, form: -1 })}
			/>
			<div class="actions">
				<button
					type="button"
					class="button button--quiet"
					aria-disabled={!ready || here < 2}
					onclick={() => ready && here > 1 && next(-1)}>Previous</button
				>
				<button
					type="button"
					class="button button--quiet"
					aria-disabled={!ready || here < 2}
					onclick={() => ready && here > 1 && next(1)}>Next machine</button
				>
			</div>
			<Verdict {status} paused={lab.paused} all={params.form === ALL_THREE} />
		</div>

		<div>
			<Segmented
				name="np-form"
				legend="Three machines draw this path"
				options={[
					{ value: '0', label: 'A' },
					{ value: '1', label: 'B' },
					{ value: '2', label: 'C' },
					{ value: String(ALL_THREE), label: 'All' }
				]}
				bind:value={
					() => String(Math.max(0, params.form)),
					(to) => {
						params.form = Number(to);
						asked = true;
						lab.scene?.choose();
					}
				}
			/>
			<div class="turn">
				<Range
					id="np-turn"
					label="Turned"
					bind:value={
						() => (ready ? Math.round(params.turn) : 0),
						(to) => {
							params.turn = to;
							asked = true;
							lab.scene?.wake();
						}
					}
					min={0}
					max={100}
					step={1}
					format={(v) => `${v} %`}
					disabled={!ready}
				/>
			</div>
			<div class="actions">
				<button
					type="button"
					class="button button--quiet"
					aria-disabled={!ready}
					onclick={() => (status?.turning ? lab.scene?.pause : lab.scene?.play)?.()}
					>{status?.turning ? 'Pause' : 'Turn it'}</button
				>
				<button
					type="button"
					class="button button--quiet"
					aria-disabled={!ready}
					onclick={() => {
						const drawing = ready && lab.scene?.parts();
						if (drawing) save(drawing, 'image/svg+xml', 'nine-points-parts.svg');
					}}>Save the parts</button
				>
			</div>
		</div>

		<div>
			<p class="field-label">Ask for more</p>
			<div class="actions long">
				<button
					type="button"
					class="button button--quiet"
					aria-disabled={!status?.giving && (phase !== 'ready' || counts[BUILT] > 0)}
					onclick={() => (status?.giving || (phase === 'ready' && !counts[BUILT])) && lab.scene?.give()}
					>{status?.giving ? 'Stop looking' : 'Let the points give way'}</button
				>
				<button
					type="button"
					class="button button--quiet"
					aria-disabled={!ready && !status?.plain}
					onclick={() => {
						asked ||= ready;
						if (ready || status?.plain) lab.scene?.plain();
					}}
					>{status?.plain ? 'Put it away' : 'Try the plain way'}</button
				>
				<button
					type="button"
					class="button button--quiet"
					aria-disabled={!lab.scene}
					onclick={() => {
						const counting = phase === 'counting';
						// Instead of whatever was to begin in a moment.
						lab.later(() => (counting ? lab.scene?.find() : lab.scene?.count()));
					}}
					>{phase === 'counting' ? 'Stop counting' : 'Count from nothing'}</button
				>
			</div>
			<More {status} />
		</div>
	{/snippet}

	{#snippet telemetry()}
		<dl>
			<div>
				<dt>Families found</dt>
				<dd>{phase === 'ready' ? `${status!.arrived.toLocaleString('en')} / ${ALL.toLocaleString('en')}` : '--'}</dd>
			</div>
			<div><dt>Found in</dt><dd>{phase === 'ready' ? `${status!.took.toFixed(1)} s` : '--'}</dd></div>
			<div>
				<dt>Pen off the points</dt>
				<dd>{shown && !shown.misses.length ? small(shown.off) : '--'}</dd>
			</div>
			<div><dt>Longest part</dt><dd>{form ? long(form.longest) : '--'}</dd></div>
			<div><dt>Arms that go round</dt><dd>{form ? { rockers: 0, crank: 1, 'two cranks': 2 }[form.kind] : '--'}</dd></div>
			<div>
				<dt>Room between parts</dt>
				<dd>{form ? (form.room < 0 ? 'None' : `${form.room.toFixed(1)} mm`) : '--'}</dd>
			</div>
		</dl>
	{/snippet}
</Instrument>

<style>
	canvas {
		touch-action: pan-y;
	}

	.field-label {
		margin-bottom: var(--space-2);
		font-size: var(--text-small);
		font-weight: 520;
	}

	.sets {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
	}

	.turn {
		margin-top: var(--space-4);
	}

	.actions {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr));
		gap: var(--space-2);
		margin-top: var(--space-3);
	}

	.long {
		grid-template-columns: 1fr;
	}

	.button[aria-disabled='true'] {
		opacity: 0.5;
	}
</style>
