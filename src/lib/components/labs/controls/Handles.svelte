<!--
	Places on a picture that can be pulled, or moved with the keyboard. The scene under
	them knows where they are on the screen, and what lies under a finger.
-->
<script lang="ts">
	import { tick, type Snippet, untrack } from 'svelte';

	type Place = readonly [x: number, y: number];
	let {
		places,
		latest = $bindable(0),
		describedby,
		name,
		mark,
		onpull,
		onstep,
		ondelete,
		onlet = () => {},
		onsize
	}: {
		/** In pixels of the picture, or nothing for one that is not to be seen now. */
		places: readonly (Place | null)[];
		/** The one that was last touched. */
		latest?: number;
		describedby: string;
		name: (i: number) => string;
		/** What is written at it. */
		mark?: Snippet<[number]>;
		onpull: (i: number, to: Place) => void;
		/** An arrow key: one step across or up, and a longer one with shift. */
		onstep: (i: number, by: Place, far: boolean) => void;
		ondelete?: (i: number) => void;
		/** It was let go. */
		onlet?: () => void;
		/** The picture has another size. */
		onsize: () => void;
	} = $props();

	const steps: Record<string, Place> = {
		ArrowLeft: [-1, 0],
		ArrowRight: [1, 0],
		ArrowUp: [0, 1],
		ArrowDown: [0, -1]
	};
	function press(event: KeyboardEvent, i: number) {
		const step = steps[event.key];
		if (step) onstep(i, step, event.shiftKey);
		else if (ondelete && (event.key === 'Delete' || event.key === 'Backspace')) {
			ondelete(i);
			// It takes its button with it. Whoever works with the keyboard goes on from the next.
			void tick().then(() => (board?.children[latest] as HTMLElement | undefined)?.focus());
		} else return;
		event.preventDefault();
	}

	let board = $state<HTMLElement>();
	let pulled = -1;
	/** Where two of them overlap, a finger means the one that it is nearer to. */
	function take(event: PointerEvent) {
		if (event.button || !board) return;
		const { left, top } = board.getBoundingClientRect();
		const off = places.map((place) =>
			place ? Math.hypot(place[0] + left - event.clientX, place[1] + top - event.clientY) : Infinity
		);
		pulled = latest = off.indexOf(Math.min(...off));
		// The browser gives the focus to the one on top.
		event.preventDefault();
		(board.querySelector(`[data-at='${pulled}']`) as HTMLElement | null)?.focus({ preventScroll: true });
	}
	function pull(event: PointerEvent) {
		if (pulled < 0 || !board) return;
		const { left, top } = board.getBoundingClientRect();
		onpull(pulled, [event.clientX - left, event.clientY - top]);
	}
	function letGo() {
		if (pulled >= 0) onlet();
		pulled = -1;
	}
	let [wide, tall] = $state([0, 0]);
	$effect(() => {
		if (wide && tall) untrack(onsize);
	});
</script>

<svelte:window onpointermove={pull} onpointerup={letGo} onpointercancel={letGo} />

<div class="board" bind:this={board} bind:clientWidth={wide} bind:clientHeight={tall}>
	{#each places as place, i (i)}
		{#if place}
			<button
				type="button"
				class:latest={i === latest}
				class:marked={mark}
				style:left="{place[0]}px"
				style:top="{place[1]}px"
				aria-label={name(i)}
				aria-describedby={describedby}
				onfocus={() => (latest = i)}
				onkeydown={(event) => press(event, i)}
				data-at={i}
				onpointerdown={take}>{@render mark?.(i)}</button
			>
		{/if}
	{/each}
</div>

<style>
	.board {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	button {
		position: absolute;
		width: 2.75rem;
		height: 2.75rem;
		margin: -1.375rem 0 0 -1.375rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		cursor: grab;
		pointer-events: auto;
		touch-action: none;
	}

	button::before {
		content: '';
		position: absolute;
		inset: calc(50% - 0.4375rem);
		border: 1.5px solid var(--fg);
		border-radius: 50%;
		background: var(--bg-raised);
	}

	button.latest::before {
		background: var(--fg);
	}

	/* What is marked is drawn by the scene, and the handle is a ring around it. */
	button.marked::before {
		border-color: transparent;
		background: none;
	}

	button.marked:is(:hover, :focus-visible, :active)::before {
		border-color: var(--fg);
	}

	button:active {
		cursor: grabbing;
	}
</style>
