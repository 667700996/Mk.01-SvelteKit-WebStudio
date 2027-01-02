<!-- Places on a picture that can be pulled, or moved with the keyboard. The scene knows where. -->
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
		ontake = () => {},
		onlet = () => {},
		onsize
	}: {
		/** In pixels of the picture, or nothing for one that is not to be seen now. */
		places: readonly (Place | null)[];
		latest?: number;
		describedby: string;
		name: (i: number) => string;
		/** What is written at it. */
		mark?: Snippet<[number]>;
		onpull: (i: number, to: Place) => void;
		/** An arrow key: one step across or up, and a longer one with shift. */
		onstep: (i: number, by: Place, far: boolean) => void;
		ondelete?: (i: number) => void;
		ontake?: () => void;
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
		byHand = false;
		const step = steps[event.key];
		if (step) onstep(i, step, event.shiftKey);
		else if (ondelete && (event.key === 'Delete' || event.key === 'Backspace')) {
			ondelete(i);
			// It takes its button with it. Whoever works with the keyboard goes on from the next.
			void tick().then(() => buttonAt(latest)?.focus());
		} else return;
		event.preventDefault();
	}

	let board = $state<HTMLElement>();
	/** A place that is not to be seen has no button, and those after it move up. */
	const buttonAt = (i: number) =>
		board?.querySelectorAll('button')[places.slice(0, i).filter(Boolean).length];
	let pulled = -1;
	/** A finger sees where it is. The ring around what has the focus is for the keyboard. */
	let byHand = $state(false);
	/** How far beside the place it was taken. It stays as far from the finger, and does not jump to it. */
	let grip: Place = [0, 0];
	/** Where two of them overlap, a finger means the one that it is nearer to. */
	function take(event: PointerEvent) {
		if (event.button || !board) return;
		const { left, top } = board.getBoundingClientRect();
		const off = places.map((place) =>
			place ? Math.hypot(place[0] + left - event.clientX, place[1] + top - event.clientY) : Infinity
		);
		pulled = latest = off.indexOf(Math.min(...off));
		byHand = true;
		const [x, y] = places[pulled]!;
		grip = [event.clientX - left - x, event.clientY - top - y];
		ontake();
		// The browser gives the focus to the one on top.
		event.preventDefault();
		buttonAt(pulled)?.focus({ preventScroll: true });
	}
	function pull(event: PointerEvent) {
		if (pulled < 0 || !board) return;
		const { left, top } = board.getBoundingClientRect();
		onpull(pulled, [event.clientX - left - grip[0], event.clientY - top - grip[1]]);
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
			<!-- The ground around a place, where a finger is caught. Which place it means is asked afterwards. -->
			<div
				class="reach"
				style:left="{place[0]}px"
				style:top="{place[1]}px"
				role="presentation"
				onpointerdown={take}
			>
				<button
					type="button"
					class:latest={i === latest}
					class:marked={mark}
					class:quiet={byHand}
					aria-label={name(i)}
					aria-describedby={describedby}
					onfocus={() => (latest = i)}
					onkeydown={(event) => press(event, i)}>{@render mark?.(i)}</button
				>
			</div>
		{/if}
	{/each}
</div>

<style>
	.board {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.reach {
		position: absolute;
		width: 2.75rem;
		height: 2.75rem;
		margin: -1.375rem 0 0 -1.375rem;
		border-radius: 50%;
		cursor: grab;
		pointer-events: auto;
		touch-action: none;
	}

	button {
		position: absolute;
		inset: 0;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		/* Where two of them overlap, neither is in the other's way. */
		pointer-events: none;
	}

	button::before {
		content: '';
		position: absolute;
		inset: calc(50% - 0.4375rem);
		border: 1.5px solid var(--fg);
		border-radius: 50%;
		background: var(--bg-raised);
	}

	button.quiet {
		outline: none;
	}

	button.latest::before {
		background: var(--fg);
	}

	/* What is marked is drawn by the scene, and the handle is a ring around it. */
	button.marked::before {
		border-color: transparent;
		background: none;
	}

	.reach:is(:hover, :active) > button.marked::before,
	button.marked:focus-visible::before {
		border-color: var(--fg);
	}

	.reach:active {
		cursor: grabbing;
	}
</style>
