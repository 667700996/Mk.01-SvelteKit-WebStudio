<!--
	Quantum Docs — a document whose numbers are formulas, and which runs both
	ways. Drag a blue number and every figure that depends on it recomputes,
	in topological order, and only those. Drag a black one, an answer, and the
	blue numbers move instead, by as little as will do. The source of every
	cell is editable on the right; the graph beneath it is drawn from the live
	dependency structure, not from a picture.
-->
<script lang="ts">
	import { onMount, tick, untrack } from 'svelte';
	import Range from '$lib/components/labs/controls/Range.svelte';
	import {
		ask,
		leanings,
		open,
		prove,
		type Inquiry,
		type Proof,
		type Question
	} from '$lib/engine/calc/question';
	import { Sheet, type Cell } from '$lib/engine/calc/sheet';
	import { answer, choices } from '$lib/engine/calc/tape';
	import { createDesk, type Desk } from '$lib/engine/desk';

	interface Input {
		name: string;
		min: number;
		max: number;
		step: number;
		unit: string;
	}

	const inputs: Input[] = [
		{ name: 'scripts', min: 0, max: 2000, step: 5, unit: 'KB' },
		{ name: 'images', min: 0, max: 5000, step: 10, unit: 'KB' },
		{ name: 'fonts', min: 0, max: 400, step: 5, unit: 'KB' },
		{ name: 'bandwidth', min: 0.5, max: 100, step: 0.5, unit: 'Mbps' },
		{ name: 'rtt', min: 5, max: 600, step: 5, unit: 'ms' }
	];

	const definitions: Record<string, string> = {
		scripts: '180',
		images: '420',
		fonts: '60',
		bandwidth: '9',
		rtt: '150',
		weight: 'scripts + images + fonts',
		handshake: 'rtt * 3',
		download: 'weight * 8 / bandwidth',
		parse: 'scripts * 1.2',
		lcp: 'handshake + download + parse * 0.4',
		budget: '2500',
		verdict: 'lcp <= budget ? "inside the budget" : lcp <= 4000 ? "over budget" : "far over budget"',
		headroom: 'abs(budget - lcp)'
	};

	const sheet = new Sheet(definitions);
	let version = $state(0);
	let pulse = $state(0);
	let draft = $state('');
	let draftError = $state('');
	// Open on one edit's worth of work, not the full build, in the prerender and here alike.
	sheet.set('scripts', definitions.scripts);
	// Timings are measured in this browser, never shown from the prerender.
	let measured = $state(false);
	onMount(() => {
		measured = true;
	});

	const cells = $derived.by(() => {
		void version;
		return [...sheet.cells.values()];
	});
	const report = $derived.by(() => {
		void version;
		return sheet.last;
	});

	function commit(name: string, source: string) {
		sheet.set(name, source);
		edited();
		origin = null;
		wanted = null;
		verdict = { kind: 'idle', want: '' };
		version += 1;
		pulse += 1;
	}

	const value = (name: string) => {
		void version;
		return sheet.get(name);
	};

	// Asking backwards ----------------------------------------------------------

	const KINDS: Record<string, Kind> = {
		weight: 'kb',
		handshake: 'ms',
		download: 'ms',
		parse: 'ms',
		lcp: 'ms',
		headroom: 'ms'
	};
	const UNITS: Partial<Record<Kind, string>> = { ms: 'ms', kb: 'KB' };
	/** Half of the last figure that is shown. */
	const within = (name: string, v: number) =>
		KINDS[name] && Math.abs(v) < 1000
			? 0.5
			: 10 ** (Math.floor(Math.log10(Math.abs(v) || 1)) - 2) / 2;

	let asked = $state('lcp');
	let held: string[] = $state([]);
	let keep: string[] = $state([]);
	/** Counts the edits that a question has to start again from: every one but its own replies. */
	let edits = $state(0);
	/** The edit that the open question knows of. */
	let opened = $state(0);
	let reopening = 0;

	/** Proving how far an answer can go takes time with others kept, so a drag has to pause first. */
	function edited(now = false) {
		edits += 1;
		clearTimeout(reopening);
		if (now || !keep.length) opened = edits;
		else reopening = window.setTimeout(() => (opened = edits), 160);
	}
	onMount(() => () => clearTimeout(reopening));
	/** The inputs as they were before the first question since the last edit by hand. */
	let origin: Record<string, string> | null = $state.raw(null);
	/** What was last asked for, so that it can be asked again with something held or kept. */
	let wanted: number | string | null = null;
	let verdict: { kind: 'idle' | 'found' | 'none' | 'never'; want: string } = $state({
		kind: 'idle',
		want: ''
	});

	/** Every answer: a cell that reads others, and that a question can be put to. */
	const answers = $derived.by(() => {
		void edits;
		return [...sheet.cells.values()].filter((cell) => cell.deps.length).map((cell) => cell.name);
	});
	const numeric = $derived.by(() => {
		void edits;
		return answers.filter((name) => typeof sheet.get(name) === 'number');
	});
	const units = () =>
		Object.fromEntries(
			keep
				.filter(
					(name) =>
						name !== asked &&
						sheet.cells.get(name)?.deps.length &&
						typeof sheet.get(name) === 'number'
				)
				.map((name) => [name, within(name, Number(sheet.get(name)))])
		);
	const question = $derived.by(() => {
		void opened;
		return open(sheet, asked, inputs, new Set(held), units(), true);
	});

	// With answers kept, how far this one can go is proven off the main thread.
	let proven = $state.raw<({ of: Question } & Proof) | null>(null);
	const proving = $derived(
		typeof question !== 'string' &&
			question.kept.length > 0 &&
			(proven?.of !== question || opened !== edits)
	);
	const like = (one: Question, other: Question) =>
		one.name === other.name &&
		String(one.inputs) === String(other.inputs) &&
		String(one.kept.map(({ name }) => name)) === String(other.kept.map(({ name }) => name));
	/** The question with the best ends known. While new ones are proven, the last ones stand in. */
	const live = $derived.by((): Question | null => {
		if (typeof question === 'string') return null;
		if (!question.kept.length || !proven || !like(proven.of, question)) return question;
		return {
			...question,
			reach: proven.reach,
			words: proving ? question.words : proven.words
		};
	});

	let desk: Desk<Inquiry> | null = null;
	onMount(() => () => desk?.destroy());
	$effect(() => {
		const mine = question;
		if (typeof mine === 'string' || !mine.kept.length) return desk?.stop();
		untrack(() => {
			desk ??= createDesk<Inquiry, Proof>(
				() =>
					new Worker(new URL('$lib/engine/calc/prove.worker.ts', import.meta.url), {
						type: 'module'
					}),
				async () => prove,
				{
					news: settled,
					// No closer ends were found, and the ones at hand hold.
					done: () => {
						if (typeof question !== 'string' && proven?.of !== question) settled(question);
					},
					failed: (reason) => {
						console.error(reason);
						if (typeof question !== 'string') settled(question);
					}
				}
			);
			desk.start({
				sources: Object.fromEntries([...sheet.cells].map(([name, { source }]) => [name, source])),
				name: asked,
				inputs: $state.snapshot(inputs),
				held: $state.snapshot(held),
				keep: units()
			});
		});
	});
	function settled(proof: Proof) {
		if (typeof question === 'string') return;
		proven = { of: question, ...proof };
		// The search failed without knowing the furthest points. Now it does.
		if (verdict.kind === 'none' && wanted !== null) pull(wanted);
	}

	/** How far each answer in the prose can go, for its slider, and which of them say words. */
	const reaches = $derived.by(() => {
		void edits;
		const found = new Map<string, Question['reach']>();
		for (const name of Object.keys(KINDS)) {
			const other = open(sheet, name, inputs, new Set(held));
			if (typeof other !== 'string') found.set(name, other.reach);
		}
		return found;
	});
	const words = $derived.by(() => {
		void edits;
		return new Set(answers.filter((name) => choices(sheet, name).length > 1));
	});

	function choose(name: string) {
		if (name === asked) return;
		asked = name;
		wanted = null;
		edited(true);
		verdict = { kind: 'idle', want: '' };
	}

	/** Clicking a word in the prose leads to the words it could be. */
	async function chooseWord(name: string) {
		choose(name);
		await tick();
		document.querySelector<HTMLElement>('.words [aria-pressed="true"]')?.focus();
	}

	const sources = () =>
		Object.fromEntries(inputs.map(({ name }) => [name, sheet.cells.get(name)!.source]));

	function put(values: Record<string, string>) {
		sheet.assign(values);
		version += 1;
		pulse += 1;
	}

	function pull(want: number | string) {
		clearTimeout(reopening);
		opened = edits;
		if (!live) return;
		wanted = want;
		const shown = typeof want === 'number' ? show(asked, want) : `“${want}”`;
		const never = live.words.find((word) => word.text === want)?.possible === false;
		// Closer than the last figure shown, or a short step of the slider could get lost.
		const reply = never ? null : ask(sheet, live, want, within(asked, +want) / 5);
		verdict = { kind: reply ? 'found' : never ? 'never' : 'none', want: shown };
		if (!reply) return;
		origin ??= sources();
		put(reply);
	}

	/** Holds an input or keeps an answer: as it was before the question, which is then asked again. */
	function pin(change: () => void) {
		if (live) put(Object.fromEntries(live.inputs.map((name, i) => [name, String(live.start[i])])));
		change();
		edited(true);
		if (wanted === null) return;
		pull(wanted);
	}

	function putBack() {
		if (origin) put(origin);
		origin = null;
		wanted = null;
		edited(true);
		verdict = { kind: 'idle', want: '' };
	}

	/** Spoken once the numbers have been still for a moment, not at every step of a drag. */
	let spoken = $state('');
	const outcome = $derived.by(() => {
		if (verdict.kind === 'found')
			return `The smallest change found that makes ${asked} ${verdict.want}. Run forwards again, the document gives ${format(asked)}.`;
		if (verdict.kind === 'never')
			return `${asked} can't say ${verdict.want}: every choice of inputs is ruled out.`;
		if (verdict.kind === 'none')
			return `No way found to make ${asked} ${verdict.want} with the rest kept. That is not a proof that there is none.`;
		return 'Say what an answer should be, and the inputs move as little as the search can manage, each counted as a share of what it was.';
	});
	$effect(() => {
		const text = verdict.kind === 'idle' ? '' : outcome;
		const timer = setTimeout(() => (spoken = text), 700);
		return () => clearTimeout(timer);
	});

	const toggle = (list: string[], name: string) =>
		list.includes(name) ? list.filter((other) => other !== name) : [...list, name];

	const leans = $derived.by(() => {
		void version;
		return live
			? leanings(
					live,
					live.inputs.map((name) => Number(sheet.get(name)))
				)
			: new Map();
	});

	/** What one more of an input would do to the answer: run forwards, not read off a slope. */
	function oneMore(name: string) {
		const i = live?.inputs.indexOf(name) ?? -1;
		if (i < 0 || !live?.tape) return NaN;
		const now = live.inputs.map((other) => Number(sheet.get(other)));
		return answer(live.tape, now.with(i, now[i] + 1)) - answer(live.tape, now);
	}

	/** What has moved since the question was put, each as a share of what it was. */
	const moves = $derived.by(() => {
		void version;
		return inputs.map(({ name, unit, min, max }) => {
			const at = live?.inputs.indexOf(name) ?? -1;
			const now = Number(sheet.get(name));
			const was = at < 0 ? now : live!.start[at];
			const share = was ? now / was - 1 : now ? 1 : 0;
			const end = now !== was && (now <= min || now >= max);
			return { name, unit, was, now, share, end, free: at >= 0, more: oneMore(name) };
		});
	});
	/** A full bar: the least round share that holds them all. */
	const full = $derived(
		[0.1, 0.25, 0.5, 1, 2.5, 10, 100, Infinity].find((share) =>
			moves.every((move) => Math.abs(move.share) <= share)
		)!
	);

	// The slider for an answer. A range that spans many sizes is drawn by ratio, not by distance.
	const scale = $derived.by(() => {
		// Between the furthest answers that were reached. The proof may lie a little further out.
		const [low, high] = live?.reach?.found ?? [0, 1];
		const ratio = low > 0 && high / low > 20;
		return {
			to: (v: number) =>
				high > low ? (ratio ? Math.log(v / low) / Math.log(high / low) : (v - low) / (high - low)) : 0,
			from: (t: number) => (ratio ? low * (high / low) ** t : low + t * (high - low))
		};
	});

	/** Where the slider stands, on one of its own steps, so that the browser has nothing to correct. */
	const at = $derived(+scale.to(Number(value(asked))).toFixed(3));
	function slide(t: number) {
		const reach = live?.reach;
		if (!reach || t === at) return;
		pull(t <= 0 ? reach.found[0] : t >= 1 ? reach.found[1] : round(scale.from(t)));
	}

	/** Lets the prose grow by a line but not shrink, so what is below it stays under the pointer. */
	function settle(node: HTMLElement) {
		let width = 0;
		const observer = new ResizeObserver(() => {
			if (node.clientWidth !== width) node.style.minHeight = '';
			width = node.clientWidth;
			// Not offsetHeight, which is rounded up, and would make the page a pixel longer.
			node.style.minHeight = `${node.getBoundingClientRect().height}px`;
		});
		observer.observe(node);
		return () => observer.disconnect();
	}

	/** A proven end, or that there is none. */
	const end = (v: number, word: string) =>
		Number.isFinite(v) ? `${word} ${show(asked, v)}` : '';
	const proof = $derived.by(() => {
		if (proving) return 'Proving how far, with the rest kept';
		const { low, high } = live?.reach ?? { low: 0, high: 0 };
		const ends = [end(low, 'below'), end(high, 'above')].filter(Boolean).join(' or ');
		return ends ? `Proven: nothing ${ends}` : 'No limit either way';
	});

	const signed = (v: number, digits: number) =>
		`${v < 0 ? '−' : '+'}${Math.abs(v).toLocaleString('en', { maximumFractionDigits: digits })}`;


	type Kind = 'ms' | 'kb' | 'text';

	function format(name: string) {
		void version;
		const cell = sheet.cells.get(name);
		if (!cell || cell.error) return '⚠ error';
		return typeof cell.value === 'number' ? show(name, cell.value) : String(cell.value);
	}

	/** Three figures, or every whole one there is. */
	const figures = (v: number) => (Math.abs(v) >= 99.95 ? String(Math.round(v)) : v.toPrecision(3));

	function show(name: string, v: number) {
		const kind = KINDS[name] ?? 'text';
		if (kind === 'kb') return `${(Math.round(v) || 0).toLocaleString('en')} KB`;
		if (kind === 'ms')
			return Math.abs(v) >= 999.5 ? `${figures(v / 1000)} s` : `${Math.round(v) || 0} ms`;
		return String(+v.toPrecision(3));
	}

	/** The nearest number of four figures at most, for an answer that is dragged. */
	const round = (v: number) => {
		const unit = 10 ** Math.max(-2, Math.floor(Math.log10(Math.abs(v) || 1)) - 3);
		return Math.round(v / unit) * unit;
	};

	/** Dragging an answer: a hundredth of it for every 2 px, or for every arrow key. */
	function pulling(node: HTMLElement, name: string) {
		let startX = 0;
		let from = 0;
		let dragging = false;
		const go = (want: number) => {
			const [low, high] = reaches.get(name)?.found ?? [want, want];
			choose(name);
			pull(Math.min(high, Math.max(low, round(want))));
		};
		const down = (event: PointerEvent) => {
			choose(name);
			dragging = true;
			startX = event.clientX;
			from = Number(sheet.get(name)) || 1;
			node.setPointerCapture(event.pointerId);
			event.preventDefault();
			node.focus({ preventScroll: true });
		};
		const move = (event: PointerEvent) => {
			if (dragging) go(from * 1.01 ** ((event.clientX - startX) / (event.shiftKey ? 20 : 2)));
		};
		const up = () => (dragging = false);
		const key = (event: KeyboardEvent) => {
			const now = Number(sheet.get(name)) || 0;
			const unit = Math.max(2 * within(name, now), Math.abs(now) / 100);
			const steps: Record<string, number> = {
				ArrowRight: 1,
				ArrowUp: 1,
				ArrowLeft: -1,
				ArrowDown: -1,
				PageUp: 10,
				PageDown: -10
			};
			const [low, high] = reaches.get(name)?.found ?? [now, now];
			if (event.key === 'Home') go(low);
			else if (event.key === 'End') go(high);
			else if (event.key in steps) go(now + steps[event.key] * unit);
			else return;
			event.preventDefault();
		};
		node.addEventListener('pointerdown', down);
		node.addEventListener('pointermove', move);
		node.addEventListener('pointerup', up);
		node.addEventListener('pointercancel', up);
		node.addEventListener('keydown', key);
		return {
			destroy() {
				node.removeEventListener('pointerdown', down);
				node.removeEventListener('pointermove', move);
				node.removeEventListener('pointerup', up);
				node.removeEventListener('pointercancel', up);
				node.removeEventListener('keydown', key);
			}
		};
	}

	// Scrubbing ---------------------------------------------------------------

	function scrub(node: HTMLElement, input: Input) {
		let startX = 0;
		let startValue = 0;
		let dragging = false;

		const set = (next: number) => {
			const clamped = Math.min(input.max, Math.max(input.min, next));
			const rounded = Math.round(clamped / input.step) * input.step;
			commit(input.name, String(+rounded.toFixed(4)));
		};
		const down = (event: PointerEvent) => {
			dragging = true;
			startX = event.clientX;
			startValue = Number(sheet.get(input.name)) || 0;
			node.setPointerCapture(event.pointerId);
			event.preventDefault();
		};
		const move = (event: PointerEvent) => {
			if (!dragging) return;
			// One step per 3 px; hold Shift for ten times finer.
			const steps = Math.round((event.clientX - startX) / (event.shiftKey ? 30 : 3));
			set(startValue + steps * input.step);
		};
		const up = () => (dragging = false);
		const key = (event: KeyboardEvent) => {
			const current = Number(sheet.get(input.name)) || 0;
			const delta: Record<string, number> = {
				ArrowRight: 1,
				ArrowUp: 1,
				ArrowLeft: -1,
				ArrowDown: -1,
				PageUp: 10,
				PageDown: -10
			};
			if (event.key === 'Home') set(input.min);
			else if (event.key === 'End') set(input.max);
			else if (event.key in delta) set(current + delta[event.key] * input.step);
			else return;
			event.preventDefault();
		};
		node.addEventListener('pointerdown', down);
		node.addEventListener('pointermove', move);
		node.addEventListener('pointerup', up);
		node.addEventListener('keydown', key);
		return {
			destroy() {
				node.removeEventListener('pointerdown', down);
				node.removeEventListener('pointermove', move);
				node.removeEventListener('pointerup', up);
				node.removeEventListener('keydown', key);
			}
		};
	}

	const input = (name: string) => inputs.find((i) => i.name === name)!;

	// Adding a cell -------------------------------------------------------------

	function add(event: SubmitEvent) {
		event.preventDefault();
		const match = /^\s*([A-Za-z_]\w*)\s*=\s*(.+)$/.exec(draft);
		if (!match) {
			draftError = 'Write it as name = formula, e.g. total = weight * 2';
			return;
		}
		draftError = '';
		commit(match[1], match[2]);
		draft = '';
	}

	// Graph layout --------------------------------------------------------------

	const graph = $derived.by(() => {
		void version;
		const layers = sheet.layers();
		const columns = new Map<number, string[]>();
		for (const [name, depth] of layers) {
			if (!columns.has(depth)) columns.set(depth, []);
			columns.get(depth)!.push(name);
		}
		const depthCount = Math.max(...columns.keys()) + 1;
		const tallest = Math.max(...[...columns.values()].map((c) => c.length));
		const W = 440;
		const H = Math.max(140, tallest * 30 + 20);
		const position = new Map<string, { x: number; y: number }>();
		for (const [depth, names] of columns) {
			names.forEach((name, i) => {
				position.set(name, {
					x: 12 + (depth / Math.max(1, depthCount - 1)) * (W - 84),
					y: ((i + 0.5) * H) / names.length
				});
			});
		}
		// Edges are horizontal-tangent cubics from a dependency to its reader.
		const edges: { d: string; from: string; to: string; key: string }[] = [];
		for (const cell of sheet.cells.values()) {
			for (const dep of cell.deps) {
				const a = position.get(dep);
				const b = position.get(cell.name);
				if (!a || !b) continue;
				const mid = (a.x + b.x) / 2;
				const d = `M${a.x + 6} ${a.y} C ${mid} ${a.y}, ${mid} ${b.y}, ${b.x - 6} ${b.y}`;
				edges.push({ d, from: dep, to: cell.name, key: `${dep}>${cell.name}` });
			}
		}
		return { W, H, position, edges };
	});

	const recomputed = $derived(new Set(report.order));
	const errorOf = (cell: Cell) =>
		cell.error
			? `${cell.error.message}${cell.error.span ? ` (col ${cell.error.span.start + 1})` : ''}`
			: '';
</script>

{#snippet number(name: string)}
	{@const spec = input(name)}
	<span
		class="scrub tabular"
		role="slider"
		tabindex="0"
		aria-label={name}
		aria-valuemin={spec.min}
		aria-valuemax={spec.max}
		aria-valuenow={Number(value(name))}
		aria-valuetext="{value(name)} {spec.unit}"
		use:scrub={spec}>{+Number(value(name)).toPrecision(3)}</span
	>
	{spec.unit}
{/snippet}

{#snippet out(name: string, tail = '')}
	{@const reach = reaches.get(name)}
	<!-- The flash runs under two names, so that a new one starts without a new element. -->
	<!-- What follows a number never starts a line. -->
	<span class="whole"
		><output
		class="computed tabular"
		class:fresh={recomputed.has(name) && pulse % 2 === 0}
		class:afresh={recomputed.has(name) && pulse % 2 === 1}
		class:error={(void version, !!sheet.cells.get(name)?.error)}
		aria-live="off"
		>{#if reach}<span
				class="pull"
				class:asked={asked === name}
				role="slider"
				tabindex="0"
				aria-label="Answer: {name}"
				aria-valuemin={+reach.found[0].toPrecision(6)}
				aria-valuemax={+reach.found[1].toPrecision(6)}
				aria-valuenow={Number(value(name))}
				aria-valuetext={format(name)}
				use:pulling={name}>{format(name)}</span
			>{:else if words.has(name)}<button
				type="button"
				class="pull word"
				class:asked={asked === name}
				aria-label="{format(name)}: ask for another"
				onclick={() => chooseWord(name)}>{format(name)}</button
			>{:else}{format(name)}{/if}</output>{tail}</span>
{/snippet}

<div class="docs">
	<article class="document" aria-label="A living document">
		<p class="label kicker">Living document · drag any number, even an answer</p>
		<div class="text" {@attach settle}>
		<p class="prose">
			A page ships {@render number('scripts')} of JavaScript, {@render number('images')} of images
			and {@render number('fonts')} of web fonts — {@render out('weight')} in all. Over a
			{@render number('bandwidth')} connection with {@render number('rtt')} round trips, connecting
			takes {@render out('handshake', ',')} the bytes take {@render out('download', ',')} and a
			mid-range phone spends {@render out('parse')} compiling script.
		</p>
		<p class="prose">
			The largest paint lands near {@render out('lcp')} — {@render out('verdict', ',')} by
			{@render out('headroom', '.')}
		</p>
		</div>

		<section class="ask" aria-labelledby="ask-title">
			<div class="ask-head">
				<h2 id="ask-title" class="label">Ask it backwards</h2>
				<div class="pick">
					<label for="asked" class="label">Answer</label>
					<select id="asked" value={asked} onchange={(event) => choose(event.currentTarget.value)}>
						{#each answers as name (name)}<option>{name}</option>{/each}
					</select>
				</div>
			</div>

			<div class="outcome">
				<p class="secondary">{outcome}</p>
				<p class="sr-only" aria-live="polite">{spoken}</p>
				<button type="button" class="button button--quiet" onclick={putBack} disabled={!origin}
					>Put back</button
				>
			</div>

			<div class="want">
				{#if typeof question === 'string'}
					<p class="secondary">{question}.</p>
				{:else if live?.reach}
					<Range
						id="want"
						label="What it should be"
						min={0}
						max={1}
						step={0.001}
						format={() => format(asked)}
						bind:value={() => at, slide}
					/>
					<p class="ends tabular">
						<span>{show(asked, live.reach.found[0])}</span>
						<span class="proof">{proof}</span>
						<span>{show(asked, live.reach.found[1])}</span>
					</p>
				{:else}
					<div class="words" role="group" aria-label="What it should say">
						{#each live?.words ?? [] as word (word.text)}
							<button
								type="button"
								class="chip"
								aria-pressed={value(asked) === word.text}
								onclick={() => pull(word.text)}
							>
								{#if word.possible}{word.text}{:else}<s>{word.text}</s>
									<span class="sr-only">(proven impossible)</span>{/if}
							</button>
						{/each}
					</div>
				{/if}
			</div>

			<table class="moves tabular">
				<caption class="sr-only">What moved to give the answer</caption>
				<thead class="label">
					<tr>
						<th scope="col">Input</th>
						<th scope="col" class="wide">Change <span class="full">· a full bar is {full * 100}%</span></th>
						<th scope="col" class="end">Now</th>
						<th scope="col" class="end slope">One more</th>
						<th scope="col" class="end">Hold</th>
					</tr>
				</thead>
				<tbody>
					{#each moves as move (move.name)}
						<tr class:still={!move.free}>
							<th scope="row">{move.name}</th>
							<td class="wide">
								<div class="bar" class:end={move.end} aria-hidden="true">
									<i
										style:left="{50 + Math.min(0, move.share / full) * 50}%"
										style:width="{Math.abs(move.share / full) * 50}%"
									></i>
								</div>
								<span class="share"
									>{Math.abs(move.share) < 5e-4 ? '—' : `${signed(move.share * 100, 1)}%`}{move.end
										? ' · at its limit'
										: ''}</span
								>
							</td>
							<td class="end">{move.now.toLocaleString('en')} {move.unit}</td>
							<td class="end slope">{Number.isFinite(move.more) ? `${signed(move.more, 2)} ${UNITS[KINDS[asked]] ?? ''}` : '—'}</td>
							<td class="end hold">
								<label>
									<span class="sr-only">Hold {move.name}</span>
									<input
										type="checkbox"
										checked={held.includes(move.name)}
										onchange={() => pin(() => (held = toggle(held, move.name)))}
									/>
								</label>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>

			<div class="keep" role="group" aria-label="Answers to keep as they are">
				<span class="label">Keep</span>
				{#each numeric.filter((name) => name !== asked) as name (name)}
					<button
						type="button"
						class="chip"
						aria-pressed={keep.includes(name)}
						onclick={() => pin(() => (keep = toggle(keep, name)))}>{name}</button
					>
				{/each}
			</div>
		</section>
	</article>

	<aside class="source" aria-labelledby="source-title">
		<div class="panel-head">
			<h2 id="source-title" class="label">Source — {cells.length} cells</h2>
			<p class="label tabular">
				<!-- Always in ms: the label style uppercases, and an uppercased µ reads as M.
				     The unmeasured figure is as wide as a measured one, so the line never rewraps. -->
				{report.order.length} recomputed · {measured ? (report.micros / 1000).toFixed(2) : '-.--'} ms
			</p>
		</div>

		<ol class="cells" role="list">
			{#each cells as cell (cell.name)}
				<li class:fresh={recomputed.has(cell.name)} class:broken={!!cell.error}>
					<label for="cell-{cell.name}" class="name">{cell.name}</label>
					<input
						id="cell-{cell.name}"
						class="formula"
						value={cell.source}
						spellcheck="false"
						autocomplete="off"
						aria-invalid={!!cell.error}
						aria-describedby={cell.error ? `err-${cell.name}` : undefined}
						oninput={(event) => commit(cell.name, event.currentTarget.value)}
					/>
					{#if cell.error}
						<p class="error" id="err-{cell.name}">{errorOf(cell)}</p>
					{/if}
				</li>
			{/each}
		</ol>

		<form class="add" onsubmit={add}>
			<label for="new-cell" class="label">New cell</label>
			<div class="add-row">
				<input
					id="new-cell"
					class="formula"
					placeholder="total = weight * 2"
					bind:value={draft}
					spellcheck="false"
					autocomplete="off"
				/>
				<button type="submit" class="button button--quiet">Add</button>
			</div>
			{#if draftError}<p class="error" role="alert">{draftError}</p>{/if}
		</form>

		<figure class="graph">
			<figcaption class="label">
				Dependency graph · evaluation order {report.order.join(' → ') || '—'}
			</figcaption>
			<svg viewBox="0 0 {graph.W} {graph.H}" role="img" aria-label="Dependency graph of the cells">
				{#each graph.edges as edge (edge.key)}
					<path
						d={edge.d}
						class="edge"
						class:leans={!!leans.get(edge.from)?.share && !!leans.get(edge.to)?.share}
					/>
				{/each}
				{#each [...graph.position] as [name, p] (name)}
					<g class="node" class:fresh={recomputed.has(name)} class:broken={!!sheet.cells.get(name)?.error}>
						{#if leans.get(name)?.share}
							<circle class="halo" cx={p.x} cy={p.y} r={4 + 14 * Math.sqrt(Math.min(1, Math.abs(leans.get(name).share)))} />
						{/if}
						<circle cx={p.x} cy={p.y} r="4" />
						<text x={p.x + 8} y={p.y + 3}>{name}</text>
					</g>
				{/each}
			</svg>
		</figure>
	</aside>
</div>

<style>
	.docs {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 24rem;
		gap: var(--gutter);
		align-items: start;
	}

	.document {
		padding: clamp(1.5rem, 1rem + 2vw, 3rem);
		border-radius: var(--radius-l);
		background: var(--bg-raised);
	}

	.kicker {
		margin-bottom: var(--space-6);
		color: var(--accent);
	}

	.prose {
		max-width: 30em;
		font-size: clamp(1.25rem, 1.05rem + 0.8vw, 1.75rem);
		line-height: 1.5;
		letter-spacing: -0.018em;
	}

	.prose + .prose {
		margin-top: var(--space-5);
	}

	/* The question -------------------------------------------------------------- */

	.ask {
		container-type: inline-size;
		margin-top: var(--space-7);
		padding-top: var(--space-5);
		border-top: var(--hairline) solid var(--line-strong);
		font-size: var(--text-small);
	}

	.ask-head,
	.pick,
	.outcome,
	.keep,
	.words {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	.ask-head {
		justify-content: space-between;
	}

	select {
		padding: var(--space-2) var(--space-3);
		border: var(--hairline) solid var(--line-control);
		border-radius: var(--radius-s);
		background: var(--bg);
		color: var(--fg);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
	}

	.want {
		min-height: 5.75rem;
		margin-top: var(--space-4);
	}

	.ends {
		display: flex;
		justify-content: space-between;
		gap: var(--space-3);
		margin-top: var(--space-1);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.ends span {
		white-space: nowrap;
	}

	.ends .proof {
		text-align: center;
		white-space: normal;
	}

	.words,
	.keep {
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.word {
		padding: 0;
		background: none;
		border-width: 0 0 1.5px;
		font: inherit;
		line-height: 1.15;
		letter-spacing: inherit;
		color: inherit;
		cursor: pointer;
	}

	.chip {
		background: none;
		min-height: 1.75rem;
		padding: var(--space-1) var(--space-3);
		border: var(--hairline) solid var(--line-control);
		border-radius: 999px;
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.chip:hover {
		border-color: var(--fg);
		color: var(--fg);
	}

	.chip[aria-pressed='true'] {
		border-color: var(--fg);
		background: var(--fg);
		color: var(--bg);
	}

	.moves {
		width: 100%;
		margin-top: var(--space-4);
		border-collapse: collapse;
	}

	.moves th,
	.moves td {
		padding: var(--space-2) 0;
		border-bottom: var(--hairline) solid var(--line);
		font-weight: inherit;
		text-align: left;
		white-space: nowrap;
	}

	.moves tbody th {
		padding-right: var(--space-4);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
	}

	.moves .wide {
		width: 45%;
	}

	.moves .end {
		padding-left: var(--space-4);
		text-align: right;
	}

	.moves .full {
		color: var(--fg-3);
	}

	.moves .still {
		color: var(--fg-3);
	}

	.moves .hold {
		padding: 0;
	}

	.hold label {
		display: block;
		padding: var(--space-2) 0 var(--space-2) var(--space-4);
		cursor: pointer;
	}

	.moves input {
		width: 1.25rem;
		height: 1.25rem;
		margin: 0;
		accent-color: var(--accent);
		vertical-align: middle;
	}

	.wide .bar {
		position: relative;
		display: inline-block;
		width: 55%;
		height: 0.75rem;
		vertical-align: middle;
		background: linear-gradient(var(--line-control), var(--line-control)) center / 1px 100% no-repeat;
	}

	.bar i {
		position: absolute;
		inset-block: 2px;
		background: var(--accent);
	}

	.bar.end i {
		background: var(--danger);
	}

	.share {
		padding-left: var(--space-3);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.keep {
		margin-top: var(--space-4);
	}

	.outcome {
		justify-content: space-between;
		min-height: 3lh;
		margin-top: var(--space-4);
	}

	.outcome p {
		max-width: 34em;
	}

	.outcome button {
		flex: none;
	}

	.scrub {
		padding: 0 0.12em;
		border-bottom: 1.5px dashed var(--accent);
		color: var(--accent);
		font-weight: 600;
		cursor: ew-resize;
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
	}

	.scrub:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
		border-radius: 2px;
	}

	.computed {
		font-weight: 600;
		border-radius: 3px;
	}

	.pull {
		border-bottom: 1.5px dashed var(--line-control);
		cursor: ew-resize;
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
	}

	.pull:hover,
	.pull.asked {
		border-bottom-color: var(--fg);
	}

	.pull:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	/* Room for three figures and a point, so the lines hold still while a number changes. */
	.scrub,
	.pull:not(.word) {
		display: inline-block;
		min-width: 3.4ch;
		line-height: 1.15;
		text-align: center;
		white-space: nowrap;
	}

	.whole {
		white-space: nowrap;
	}

	.pull:not(.word) {
		min-width: 4.8ch;
	}

	.computed.fresh {
		animation: flash 900ms var(--ease-out);
	}

	.computed.afresh {
		animation: flash-again 900ms var(--ease-out);
	}

	.computed.error {
		color: var(--danger);
	}

	@keyframes flash {
		from {
			background: var(--accent-soft);
			box-shadow: 0 0 0 3px var(--accent-soft);
		}
	}

	@keyframes flash-again {
		from {
			background: var(--accent-soft);
			box-shadow: 0 0 0 3px var(--accent-soft);
		}
	}

	/* Source panel ------------------------------------------------------------ */

	.source {
		border: var(--hairline) solid var(--line);
		border-radius: var(--radius-l);
	}

	.panel-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-5);
		border-bottom: var(--hairline) solid var(--line);
	}

	.cells li {
		display: grid;
		grid-template-columns: 5.25rem minmax(0, 1fr);
		align-items: center;
		gap: var(--space-2);
		padding: 2px var(--space-5);
		border-left: 2px solid transparent;
		transition: border-color var(--duration-3) var(--ease-out);
	}

	.cells li.fresh {
		border-left-color: var(--accent);
	}

	.name {
		overflow: hidden;
		color: var(--fg-2);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		text-overflow: ellipsis;
	}

	.formula {
		width: 100%;
		min-width: 0;
		padding: var(--space-1) var(--space-2);
		border: var(--hairline) solid transparent;
		border-radius: var(--radius-s);
		background: transparent;
		color: var(--fg);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
	}

	.formula:hover {
		border-color: var(--line);
	}

	.formula:focus {
		border-color: var(--line-control);
		background: var(--bg);
		outline: 2px solid var(--accent);
		outline-offset: -1px;
	}

	.broken .formula {
		border-color: color-mix(in oklab, var(--danger) 50%, transparent);
	}

	.error {
		grid-column: 2;
		padding: 0 var(--space-2) var(--space-1);
		color: var(--danger);
		font-size: 0.75rem;
	}

	.add {
		padding: var(--space-4) var(--space-5);
		border-top: var(--hairline) solid var(--line);
	}

	.add-row {
		display: flex;
		gap: var(--space-2);
		margin-top: var(--space-2);
	}

	.add-row .formula {
		border-color: var(--line);
	}

	.add .error {
		padding: var(--space-2) 0 0;
	}

	.graph {
		padding: var(--space-4) var(--space-5);
		border-top: var(--hairline) solid var(--line);
	}

	.graph figcaption {
		margin-bottom: var(--space-3);
		overflow-wrap: anywhere;
	}

	.graph svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.edge {
		fill: none;
		stroke: var(--line-strong);
		stroke-width: 1;
	}

	.edge.leans {
		stroke: var(--accent);
	}

	/* Its size says how much the answer leans on the cell. */
	.node .halo {
		fill: var(--accent-soft);
		stroke: none;
	}

	.node circle {
		fill: var(--bg);
		stroke: var(--fg-3);
		stroke-width: 1.25;
		transition: fill var(--duration-3) var(--ease-out);
	}

	.node text {
		fill: var(--fg-2);
		stroke: var(--bg);
		stroke-width: 3px;
		paint-order: stroke;
		font-family: var(--font-mono);
		font-size: 11px;
	}

	.node.fresh circle:not(.halo) {
		fill: var(--accent);
		stroke: var(--accent);
	}

	.node.broken circle {
		stroke: var(--danger);
	}

	@media (max-width: 63.99rem) {
		.docs {
			grid-template-columns: 1fr;
		}
	}

	/* The card sets the room, not the window: beside the source panel it is narrow early. */
	@container (max-width: 44rem) {
		.moves .slope {
			display: none;
		}
	}

	@container (max-width: 34rem) {
		.moves .full,
		.wide .bar {
			display: none;
		}

		.share {
			padding-left: 0;
		}

		.outcome {
			flex-direction: column;
			align-items: flex-start;
		}

		.outcome p:first-child {
			min-height: 4lh;
		}
	}
</style>
