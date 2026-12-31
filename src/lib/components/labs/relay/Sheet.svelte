<!--
	One picture of the relay, drawn as large as its frame. A hand can wipe over it,
	if somebody listens.
-->
<script lang="ts">
	import { HIGH, WIDE, type Picture } from '$lib/engine/relay/picture';

	let {
		picture,
		cause = false,
		theme = 0,
		onwipe
	}: {
		picture: Picture | null;
		/** Drawn in the colour of what the page worked out. */
		cause?: boolean;
		/** Another number for every change of the colours of the page. */
		theme?: number;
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
		const steps = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 4));
		for (let k = 0; k <= steps; k++) {
			const x = from[0] + ((to[0] - from[0]) * k) / steps;
			const y = from[1] + ((to[1] - from[1]) * k) / steps;
			for (let v = Math.max(0, Math.floor(y - FINGER)); v < Math.min(height, y + FINGER); v++)
				for (let u = Math.max(0, Math.floor(x - FINGER)); u < Math.min(width, x + FINGER); u++)
					if (Math.hypot(u - x, v - y) < FINGER) {
						ink[v * width + u] = 0;
						g.clearRect(u, v, 1, 1);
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
		if (event.pointerType === 'touch') start = placeOf(event);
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
	/** The browser took the pointer away, to scroll or to pinch. */
	function drop() {
		if (wiped) undone += 1;
		wiped = last = start = null;
	}
</script>

<canvas
	bind:this={canvas}
	class:cause
	class:wipes={onwipe && picture}
	aria-hidden="true"
	onpointerdown={down}
	onpointermove={move}
	onpointerup={up}
	onpointercancel={drop}
></canvas>

<style>
	canvas {
		display: block;
		width: 100%;
		aspect-ratio: 2;
		object-fit: contain;
		color: var(--fg);
	}

	canvas.cause {
		color: var(--accent);
	}

	.wipes {
		cursor: crosshair;
		touch-action: pan-y;
	}
</style>
