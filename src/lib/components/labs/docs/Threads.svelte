<!-- A thread from the answer that is asked to every input, as thick as the answer leans on it. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import type { Asking } from './asking.svelte';
	import type { Book } from './book.svelte';
	import { INPUTS } from './page';

	let { book, asking }: { book: Book; asking: Asking } = $props();

	/** px: the thinnest thread, and how much is added for an input that the answer hangs on alone. */
	const [THIN, THICK] = [1.25, 14];
	/** px that a thread leaves a number straight down, or up, at least. */
	const STEM = 26;

	let picture: SVGSVGElement;
	let width = $state(0);
	let height = $state(0);
	/** The words move once more when the typeface is there. */
	let typeset = $state(false);
	onMount(() => void document.fonts.ready.then(() => (typeset = true)));
	let threads = $state.raw<{ name: string; d: string; wide: number }[]>([]);

	$effect(() => {
		void [book.version, width, height, typeset];
		const sheet = picture.parentElement!;
		const origin = picture.getBoundingClientRect();
		const spot = (name: string) => {
			const at = sheet.querySelector(`[data-cell="${name}"]`)?.getBoundingClientRect();
			if (!at) return null;
			const x = at.left + at.width / 2 - origin.left;
			return { x, top: at.top - origin.top, bottom: at.bottom - origin.top };
		};
		const from = spot(asking.name);
		threads = INPUTS.flatMap(({ name }) => {
			const share = Math.abs(asking.leans.get(name)?.share ?? 0);
			const to = spot(name);
			if (!from || !to || !share || name === asking.name) return [];
			// Up to an earlier line, and below one that is on the same line or further down.
			const up = to.bottom < from.top;
			const start = up ? from.top : from.bottom;
			const stem = Math.max(STEM, Math.abs(start - to.bottom) * 0.45);
			const d = `M${from.x} ${start}C${from.x} ${start + (up ? -stem : stem)} ${to.x} ${to.bottom + stem} ${to.x} ${to.bottom}`;
			return [{ name, d, wide: THIN + THICK * Math.min(1, share) }];
		});
	});
</script>

<svg bind:this={picture} bind:clientWidth={width} bind:clientHeight={height} aria-hidden="true">
	{#each threads as { name, d, wide } (name)}<path {d} stroke-width={wide} />{/each}
</svg>

<style>
	svg {
		position: absolute;
		inset: 0;
		z-index: -1;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}

	path {
		fill: none;
		stroke: var(--accent);
		stroke-linecap: round;
		opacity: 0.17;
	}
</style>
