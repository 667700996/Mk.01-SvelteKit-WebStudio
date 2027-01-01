<!--
	One picture of the relay, drawn as large as its frame. A hand can wipe over it,
	if somebody listens, or draw on it.
-->
<script lang="ts">
	import { HIGH, WIDE, type Picture } from '$lib/engine/relay/picture';

	let {
		picture,
		cause = false,
		theme = 0,
		pen = false,
		onwipe
	}: {
		picture: Picture | null;
		/** Drawn in the colour of what the page worked out. */
		cause?: boolean;
		/** Another number for every change of the colours of the page. */
		theme?: number;
		/** The hand leaves ink instead of taking it away. */
		pen?: boolean;
		onwipe?: (wiped: Picture) => void;
	} = $props();
	let canvas: HTMLCanvasElement;

	/** Another count for every wipe that was not meant. */
	let undone = $state(0);
	$effect(() => {
		void [theme, undone];
		// A hand that still rests on the picture before this one has nothing to hold on to.
		wiped = last = start = null;
		const { width, height, ink } = picture ?? { width: WIDE, height: HIGH, ink: null };
		canvas.width = width;
		canvas.height = height;
		if (!ink) return;
		const g = canvas.getContext('2d')!;
		const image = g.createImageData(width, height);
		// First where there is ink, and then its colour.
		for (let i = 0; i < ink.length; i++) image.data[4 * i + 3] = 255 * Math.min(1, Math.max(0, ink[i]));
		g.putImageData(image, 0, 0);
		g.globalCompositeOperation = 'source-in';
		g.fillStyle = getComputedStyle(canvas).color;
		g.fillRect(0, 0, width, height);
	});

	/** How wide the finger is, in points of the picture. */
	const FINGER = 15;
	let wiped: Picture | null = null;
	let last: [number, number] | null = null;
	/** Where a finger came down, which may be on its way through the page. */
	let start: [number, number] | null = null;
	const placeOf = (event: PointerEvent): [number, number] => {
		const box = canvas.getBoundingClientRect();
		return [
			((event.clientX - box.left) / box.width) * canvas.width,
			((event.clientY - box.top) / box.height) * canvas.height
		];
	};
	function wipe(to: [number, number]) {
		if (!wiped || !last) return;
		const [from, { width, height, ink }] = [last, wiped];
		const g = canvas.getContext('2d')!;
		g.globalCompositeOperation = 'source-over';
		g.fillStyle = getComputedStyle(canvas).color;
		const steps = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 4));
		for (let k = 0; k <= steps; k++) {
			const x = from[0] + ((to[0] - from[0]) * k) / steps;
			const y = from[1] + ((to[1] - from[1]) * k) / steps;
			for (let v = Math.max(0, Math.floor(y - FINGER)); v < Math.min(height, y + FINGER); v++)
				for (let u = Math.max(0, Math.floor(x - FINGER)); u < Math.min(width, x + FINGER); u++)
					if (Math.hypot(u - x, v - y) < FINGER) {
						ink[v * width + u] = pen ? 1 : 0;
						if (pen) g.fillRect(u, v, 1, 1);
						else g.clearRect(u, v, 1, 1);
					}
		}
		last = to;
	}
	function begin(at: [number, number]) {
		if (!picture) return;
		wiped = { ...picture, ink: picture.ink.slice() };
		last = at;
		start = null;
		wipe(at);
	}
	function down(event: PointerEvent) {
		if (!onwipe || !picture || event.button) return;
		canvas.setPointerCapture(event.pointerId);
		if (event.pointerType === 'touch' && !pen) start = placeOf(event);
		else begin(placeOf(event));
	}
	function move(event: PointerEvent) {
		const to = placeOf(event);
		if (start) {
			// Only a finger that goes sideways first wants to wipe.
			const [across, along] = [Math.abs(to[0] - start[0]), Math.abs(to[1] - start[1])];
			if (Math.max(across, along) < 12) return;
			if (across < along) start = null;
			else begin(start);
		}
		wipe(to);
	}
	function up() {
		const done = wiped;
		wiped = last = start = null;
		if (done) onwipe?.(done);
	}
	/** The pen of somebody without a pointer: where it is, and whether it is down. */
	let nib = $state<[number, number] | null>(null);
	let pressed = $state(false);
	const MIDDLE: [number, number] = [WIDE / 3, HIGH / 2];
	const ARROWS: Record<string, [number, number]> = {
		ArrowLeft: [-1, 0],
		ArrowRight: [1, 0],
		ArrowUp: [0, -1],
		ArrowDown: [0, 1]
	};
	function lift() {
		if (pressed) up();
		pressed = false;
	}
	function key(event: KeyboardEvent) {
		if (!pen || event.metaKey || event.ctrlKey || event.altKey) return;
		const way = ARROWS[event.key];
		if (way) {
			nib ??= MIDDLE;
			const far = event.shiftKey ? 32 : 8;
			nib = [
				Math.min(WIDE, Math.max(0, nib[0] + far * way[0])),
				Math.min(HIGH, Math.max(0, nib[1] + far * way[1]))
			];
			if (pressed) wipe(nib);
		} else if (event.key === ' ' || event.key === 'Enter') {
			nib ??= MIDDLE;
			if (pressed) lift();
			else begin(nib);
			pressed = !!wiped;
		} else return;
		event.preventDefault();
	}
	/** The browser took the pointer away, to scroll or to pinch. */
	function drop() {
		if (wiped) undone += 1;
		wiped = last = start = null;
	}
</script>

{#snippet sheet()}
	<canvas
		bind:this={canvas}
		class:cause
		class:wipes={onwipe && picture}
		class:draws={pen}
		aria-hidden="true"
		onpointerdown={down}
		onpointermove={move}
		onpointerup={up}
		onpointercancel={drop}
	></canvas>
{/snippet}

{#if pen}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<div
		class="pad"
		role="application"
		tabindex="0"
		aria-label="Drawing pad. The arrow keys move the pen, faster with Shift. Space puts it down, and lifts it again."
		onkeydown={key}
		onfocus={(event) => event.currentTarget.matches(':focus-visible') && (nib ??= MIDDLE)}
		onblur={() => {
			lift();
			nib = null;
		}}
	>
		{@render sheet()}
		{#if nib}
			<span
				class="nib"
				class:pressed
				style:left="{(100 * nib[0]) / WIDE}%"
				style:top="{(100 * nib[1]) / HIGH}%"
			></span>
		{/if}
	</div>
{:else}
	{@render sheet()}
{/if}

<style>
	canvas {
		display: block;
		width: 100%;
		aspect-ratio: 2;
		object-fit: contain;
		color: var(--fg);
	}

	.pad {
		position: relative;
		overflow: hidden;
		border-radius: inherit;
	}

	.pad:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}

	.nib {
		position: absolute;
		width: 5.8%;
		aspect-ratio: 1;
		border: 2px solid var(--accent);
		border-radius: 50%;
		transform: translate(-50%, -50%);
		pointer-events: none;
	}

	.nib.pressed {
		background: color-mix(in srgb, var(--accent) 45%, transparent);
	}

	canvas.cause {
		color: var(--accent);
	}

	.wipes.draws {
		touch-action: none;
	}

	.wipes {
		cursor: crosshair;
		touch-action: pan-y;
	}
</style>
