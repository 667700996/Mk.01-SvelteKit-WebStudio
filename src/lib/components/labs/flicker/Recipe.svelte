<!--
	Where on the map of its two rates a reaction lies, and places there that have names. Point at another
	one, or move the two sliders below it.
-->
<script lang="ts">
	import { FEED_RANGE, KILL_RANGE, OTHERS, SCRIPT, type Recipe } from '$lib/engine/reaction/recipe';
	import Chip from '../controls/Chip.svelte';
	import Range from '../controls/Range.svelte';

	let { value, onpick }: { value: Recipe; onpick: (recipe: Recipe) => void } = $props();

	const W = 280;
	const H = 150;
	const [feeds, kills] = [FEED_RANGE, KILL_RANGE];
	const named = [{ name: 'Script', ...SCRIPT }, ...OTHERS];
	const across = (feed: number) => ((feed - feeds[0]) / (feeds[1] - feeds[0])) * W;
	const down = (kill: number) => H - ((kill - kills[0]) / (kills[1] - kills[0])) * H;
	const here = $derived(named.find((one) => one.feed === value.feed && one.kill === value.kill));
	let dragging = false;

	function point(event: PointerEvent & { currentTarget: SVGSVGElement }) {
		const box = event.currentTarget.getBoundingClientRect();
		const part = (v: number) => Math.min(1, Math.max(0, v));
		const x = part((event.clientX - box.left) / box.width);
		const y = part((event.clientY - box.top) / box.height);
		onpick({
			feed: +(feeds[0] + x * (feeds[1] - feeds[0])).toFixed(4),
			kill: +(kills[0] + (1 - y) * (kills[1] - kills[0])).toFixed(4)
		});
	}
	const rate = (v: number) => v.toFixed(4);
</script>

<div>
	<p class="title">
		<span>Recipe</span>
		<span class="label">{here?.name ?? 'Your own'}</span>
	</p>
	<svg
		viewBox="0 0 {W} {H}"
		aria-hidden="true"
		onpointerdown={(event) => {
			dragging = true;
			event.currentTarget.setPointerCapture(event.pointerId);
			point(event);
		}}
		onpointermove={(event) => dragging && point(event)}
		onpointerup={() => (dragging = false)}
		onpointercancel={() => (dragging = false)}
	>
		{#each { length: 5 }, i}
			<line x1={(W / 4) * i} x2={(W / 4) * i} y2={H} class="grid" />
			<line y1={(H / 4) * i} y2={(H / 4) * i} x2={W} class="grid" />
		{/each}
		{#each named as one (one.name)}
			<g class:on={one === here}>
				<circle cx={across(one.feed)} cy={down(one.kill)} r="3" />
				<text
					x={across(one.feed) + (one.feed > 0.09 ? -6 : 6)}
					y={down(one.kill) + 3}
					text-anchor={one.feed > 0.09 ? 'end' : 'start'}>{one.name}</text
				>
			</g>
		{/each}
		<g class="cross" transform="translate({across(value.feed)} {down(value.kill)})">
			<line x1="-9" x2="9" />
			<line y1="-9" y2="9" />
			<circle r="5" />
		</g>
	</svg>
	<div class="names" role="group" aria-label="Recipes">
		{#each named as { name, feed, kill } (name)}
			<Chip pressed={here?.name === name} onclick={() => onpick({ feed, kill })}>{name}</Chip>
		{/each}
	</div>
</div>
<Range
	id="rd-feed"
	label="Food fed in"
	bind:value={() => value.feed, (feed) => onpick({ feed, kill: value.kill })}
	min={feeds[0]}
	max={feeds[1]}
	step={0.0001}
	format={rate}
/>
<Range
	id="rd-kill"
	label="Catalyst taken out"
	bind:value={() => value.kill, (kill) => onpick({ feed: value.feed, kill })}
	min={kills[0]}
	max={kills[1]}
	step={0.0001}
	format={rate}
/>

<style>
	.title {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: var(--space-3);
		margin-bottom: var(--space-3);
		font-size: var(--text-small);
		font-weight: 520;
	}

	svg {
		display: block;
		width: 100%;
		height: auto;
		border: var(--hairline) solid var(--line);
		border-radius: var(--radius-m);
		background: var(--bg-raised);
		cursor: crosshair;
		touch-action: none;
	}

	.grid {
		stroke: var(--line);
	}

	circle,
	text {
		fill: var(--fg-3);
	}

	text {
		font-family: var(--font-mono);
		font-size: 9px;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.on > * {
		fill: var(--fg);
	}

	.cross > * {
		stroke: var(--accent);
		stroke-width: 1.25;
		fill: none;
	}

	.names {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		margin-top: var(--space-3);
	}
</style>
