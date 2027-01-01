<!--
	Nine Points — a machine of four bars whose pen goes through nine points.

	Put nine points anywhere on the paper. Nine are as many as four bars can take, and for
	every nine there are 1,442 families of machines, most of them only on paper. The page
	finds them all, and says which can exist, which a motor can drive, and which can be built.
-->
<script lang="ts">
	import { mountScene } from '$lib/engine/gl';
	import type { Point } from '$lib/engine/ground/planar';
	import { AIR } from '$lib/engine/linkage/build';
	import { byLot } from '$lib/engine/linkage/giveway';
	import { BUILT, CLOSE, CRANK, LONGEST, ORDER, REAL, WHOLE } from '$lib/engine/linkage/judge';
	import { ALL, POINTS } from '$lib/engine/linkage/points';
	import {
		ALL_THREE,
		createLinkageScene,
		type LinkageParams,
		type LinkageScene,
		type LinkageStatus,
		ROOM
	} from '$lib/engine/linkage/scene';
	import { mulberry32 } from '$lib/engine/random';
	import { follow, say } from '../address';
	import Chip from '../controls/Chip.svelte';
	import Handles from '../controls/Handles.svelte';
	import Instrument from '../controls/Instrument.svelte';
	import Range from '../controls/Range.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import Funnel from '../linkage/Funnel.svelte';
	import { sets } from '../linkage/sets';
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
		// Not at once: the address may have other points.
		start: () => lab.later(() => lab.scene?.find()),
		lost: () => {
			if (status) status = { ...status, turning: false, giving: null, plain: null };
		}
	});
	const run = lab.mount(mountScene, (canvas) =>
		createLinkageScene(canvas, params, {
			onStatus: (s) => {
				// They were moved by the page, and the address should know where to.
				if (s.gave !== null && s.gave !== status?.gave) say({ points: written(params.points) });
				status = s;
			},
			onStats: (f) => (lab.fps = f),
			onChange: () => (moved += 1)
		})
	);

	// The points --------------------------------------------------------------------------

	const same = (a: readonly Point[], b: readonly Point[]) =>
		a.every(([x, y], i) => x === b[i][0] && y === b[i][1]);
	/** Points for the address, as in -58_-20*-30_-19, or nothing if they are those that a visitor begins with. */
	const written = (points: readonly Point[]) =>
		same(points, first) ? undefined : points.map((point) => point.join('_')).join('*');
	/** The points that an address holds, or nothing if it holds none that can be used. */
	function readFrom(said: string): Point[] | null {
		const points = said.split('*').map((point) => point.split('_').map(Number));
		const good =
			points.length === POINTS &&
			points.every(
				(point, i) =>
					point.length === 2 &&
					point.every((v, k) => Math.abs(v) <= ROOM[k]) &&
					points.slice(0, i).every((other) => Math.hypot(point[0] - other[0], point[1] - other[1]) >= CLOSE)
			);
		return good ? (points as unknown as Point[]) : null;
	}
	function put(points: readonly Point[]) {
		params.points = points.map(([x, y]) => [x, y] as const);
		Object.assign(params, { stage: BEST, pick: 0, form: -1, turn: 0 });
		if (status) status = { ...status, gave: null, stays: false };
		say({ points: written(points) });
		lab.later(() => lab.scene?.find());
	}
	// A link can hold them: /labs/nine-points#points=-58_-20*-30_-19*…
	follow((said, first_) => {
		const points = said.points === undefined ? null : readFrom(said.points);
		if (points ? !same(points, params.points) : !first_ && !same(first, params.points)) put(points ?? first);
	});

	const held = (v: number, k: number) => Math.min(ROOM[k], Math.max(-ROOM[k], Math.round(v * 2) / 2));
	/** Whether it has gone somewhere else, which it does not if another one is there. */
	function move(i: number, [x, y]: Point) {
		const to: Point = [held(x, 0), held(y, 1)];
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
		say({ points: written(params.points) });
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

	/** Where the number of a point stands: on the side that the others leave free. */
	const beside = $derived(
		places.map((place) => {
			let [x, y] = [0, 0];
			for (const other of places) {
				if (!place || !other || other === place) continue;
				const [u, v] = [place[0] - other[0], place[1] - other[1]];
				const near = Math.hypot(u, v) ** 3;
				[x, y] = [x + u / near, y + v / near];
			}
			const long = Math.hypot(x, y) || 1;
			return [x / long, y / long];
		})
	);

	// What there is to say ------------------------------------------------------------------

	const many = (v: number, one: string, more = `${one}s`) =>
		`${v.toLocaleString('en')} ${v === 1 ? one : more}`;
	const long = (v: number) =>
		v >= 1e6 ? `${(v / 1e6).toFixed(0)} km` : v >= 1e4 ? `${(v / 1e3).toFixed(0)} m` : `${v.toFixed(0)} mm`;
	const small = (v: number) => {
		const power = Math.floor(Math.log10(Math.max(v, 1e-15)));
		return `10${[...String(power)].map((sign) => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(sign)]).join('')} mm`;
	};
	const phase = $derived(status?.phase);
	const shown = $derived(status?.shown ?? null);
	const counts = $derived(status?.counts ?? [0, 0, 0, 0, 0]);
	const here = $derived(counts[params.stage] ?? 0);
	const form = $derived(
		shown?.forms[shown.main]
	);
	const steps = $derived(
		['Can exist', 'Meet all nine in one go', 'And in their order', 'And a motor can drive', 'And can be built'].map(
			(label, i) => ({ label, count: phase === 'pulled' ? null : counts[i] })
		)
	);
	const ready = $derived(phase === 'ready' && !!shown && !status?.giving && !lab.paused);
	const nine = (list: readonly number[]) => list.map((i) => i + 1).join(', ').replace(/, (\d)$/, ' and $1');
	const all = (v: number) => `${v.toLocaleString('en')} of ${ALL.toLocaleString('en')}`;
	const readout = $derived.by(() => {
		if (phase === 'counting') return `${many(status!.known.at(-1)!, 'family', 'families')} known`;
		if (phase === 'finding' || !phase) return all(status?.arrived ?? 0);
		if (phase === 'pulled') return 'Let go to search';
		if (status?.giving) return `${Math.round((100 * status.giving.tries) / status.giving.of)} % tried`;
		if (!here) return 'No machine';
		return `Machine ${params.pick + 1} of ${here}`;
	});
	/** Some did not arrive, and among those there may be machines. */
	const lost = $derived(phase === 'ready' ? ALL - status!.arrived : 0);
	const spoken = $derived.by(() => {
		if (lab.unsupported || !status || phase === 'finding' || phase === 'pulled') return '';
		if (phase === 'counting') return 'Counting all machines from nothing.';
		if (phase === 'failed') return 'The search has failed.';
		if (status.giving) return 'Looking for points close by.';
		const short = lost ? ` ${many(lost, 'family', 'families')} could not be followed to these points.` : '';
		const [exist, whole, order, crank, built] = counts;
		if (!exist) return `${lost ? 'No machine was found' : 'No machine of four bars can exist'} for these points.${short}`;
		const said = [`${many(exist, 'family', 'families')} of machines can exist for these points`];
		said.push(whole ? `${whole} ${whole === 1 ? 'meets' : 'meet'} all nine in one go` : 'None meets all nine in one go');
		if (whole) said.push(order ? `${order} in their order` : 'None in their order');
		if (order) said.push(crank ? `A motor can drive ${crank} of those, and ${built || 'none'} can be built` : 'No motor can drive any of those');
		return `${said.join('. ')}.${short}`;
	});
	const changed = $derived(!same(params.points, first) || params.pick !== 0 || !!status?.own || phase === 'counting');

	const choose = (change: Partial<LinkageParams>) => {
		Object.assign(params, { turn: 0 }, change);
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
				if (spot && move(i, spot)) touched = true;
			}}
			onlet={() => {
				if (touched) settle();
				touched = false;
			}}
			onstep={(i, [x, y], far) => {
				const [u, v] = params.points[i];
				if (move(i, [u + (far ? 5 : 1) * x, v + (far ? 5 : 1) * y])) settle(500);
			}}
			onsize={() => (moved += 1)}
		>
			{#snippet mark(i)}<span class="number label" style:--x={beside[i][0]} style:--y={beside[i][1]} aria-hidden="true">{i + 1}</span>{/snippet}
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
					Pull a point, or move it with the arrow keys, and all machines are looked for again. Nine points
					are the most that four bars can be asked for.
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
			<p class="note" style:--lines={6}>
				{#if lab.paused}
					The browser took the picture away. When it comes back, the search begins again.
				{:else if phase === 'counting'}
					One machine was made up: that is the first dot. Led round in a circle, every answer comes back as an
					answer, but not always as the same one:
					<span class="tabular">{status!.known.slice(-9).map((n) => n.toLocaleString('en')).join(' → ')}</span>
				{:else if phase === 'finding' || !status}
					Every dot is a family of three machines that draw one path. All that are known for some other nine
					points are led to these: {all(status?.arrived ?? 0)} are here.
				{:else if phase === 'pulled'}
					{status.along === null
						? 'The machines that were there go along with the point, as long as they can.'
						: `${many(status.along, 'family', 'families')} of those that were there still ${status.along === 1 ? 'goes' : 'go'} along.`}
					Let it go, and all are looked for again.
				{:else if phase === 'failed'}
					The machines could not be loaded. Count them from nothing instead.
				{:else if status.giving}
					Looking for points close by that a motor can drive a machine through.
				{:else if !shown}
					{lost ? 'No machine was found for these points.' : 'No machine can exist for these points.'}
				{:else}
					{#if status.gave !== null}
						{status.gave < 0.01
							? 'The points are where they were, to a hundredth of a millimetre'
							: `The points have moved by ${status.gave.toFixed(2)} mm at most`}.
					{/if}
					{#if shown.misses.length}
						This one has to be taken apart on the way: put together as it is, its pen never comes to
						{nine(shown.misses)}. The broken line is where it goes when it is put together the other way.
					{:else if shown.stage === WHOLE}
						Its pen meets all nine in one go, but not one after the other.
					{:else if params.form === ALL_THREE}
						Three machines, and one path: whatever four bars draw, two other machines draw as well.
					{:else if form?.kind === 'rockers'}
						Its pen meets all nine in order, but no arm of it goes all the way round. A hand has to lead it
						there and back.
					{:else if form?.built}
						A motor can turn its blue arm all the way round. No part comes nearer than
						{form.room.toFixed(1)} mm to a pin that goes past it, and none is longer than {LONGEST} mm.
					{:else}
						A motor can turn its blue arm all the way round. But {form && form.room < AIR
							? 'its parts would run into each other'
							: `it is too large to be built here, with a part of ${long(form?.longest ?? 0)}`}.
					{/if}
				{/if}
				{#if lost}
					<strong>Only {all(status!.arrived)} families could be followed to these points.</strong> Points that lie in
					some special way have fewer, and there may be machines that are not listed here.
				{/if}
			</p>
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
					onclick={() => (ready || status?.plain) && lab.scene?.plain()}
					>{status?.plain ? 'Put it away' : 'Try the plain way'}</button
				>
				<button
					type="button"
					class="button button--quiet"
					aria-disabled={!lab.scene}
					onclick={() => (phase === 'counting' ? lab.scene?.find() : lab.scene?.count())}
					>{phase === 'counting' ? 'Stop counting' : 'Count from nothing'}</button
				>
			</div>
			<p class="note" style:--lines={5}>
				{#if status?.giving}
					{many(status.giving.tries, 'start')} of {status.giving.of.toLocaleString('en')}. {status.giving.best === null
						? 'No path comes near yet.'
						: `The nearest path so far is ${status.giving.best.toFixed(2)} mm away from the farthest point.`}
				{:else if status?.plain}
					Begun anywhere and made better step by step, {many(status.plain.tries, 'start')} so far:
					{status.plain.best} of the {counts[REAL]} families, in violet.
					{#if status.plain.tries === status.plain.of}
						{(status.plain.best ?? 0) < counts[REAL]
							? `It missed ${counts[REAL] - status.plain.best!}, and it has no way to know.`
							: 'It met them all, but it has no way to know.'}
					{/if}
				{:else if phase === 'counting'}
					When four rounds bring nothing new, the count is over. Nobody told it where that will be.
				{:else if status?.own}
					Counted on this device, from one machine that was made up: {status.known
						.at(-1)
						?.toLocaleString('en')} families{status.known.at(-1) === ALL ? ', and no more' : ''}.
				{:else if status?.stays}
					From 2,000 starts, none led to a machine with a motor near these points. That does not prove that
					there is none.
				{:else if counts[BUILT]}
					A machine can be built for these points, so they can stay where they are.
				{:else if phase === 'ready'}
					The points can move a little, until a motor can drive a machine that goes through them.
				{/if}
			</p>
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
	/* A finger that moves up or down is on its way through the page. */
	canvas {
		touch-action: pan-y;
	}

	.number {
		position: absolute;
		top: 50%;
		left: 50%;
		translate: calc(-50% + 1.125rem * var(--x)) calc(-50% + 1.125rem * var(--y));
		width: 1.125rem;
		border-radius: 50%;
		/* On a part as dark as the number, it has to bring its own paper. */
		background: color-mix(in oklab, var(--bg) 82%, transparent);
		color: var(--fg);
		line-height: 1.125rem;
		text-align: center;
		letter-spacing: 0;
		pointer-events: none;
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
		/* Side by side where both have room for their words. */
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
