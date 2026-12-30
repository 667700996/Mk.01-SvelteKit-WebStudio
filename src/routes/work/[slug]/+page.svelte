<script lang="ts">
	import LivePlate from '$lib/components/ui/LivePlate.svelte';
	import { plateForProject } from '$lib/components/ui/Plate.svelte';
	import { pad } from '$lib/utils/format';

	let { data } = $props();

	const project = $derived(data.project);
	const kind = $derived(plateForProject[project.slug] ?? 'orbital');
</script>

<article>
	<header class="wrap hero">
		<nav class="grid crumbs label" aria-label="Breadcrumb">
			<a href="/work"><span class="arrow back" aria-hidden="true">←</span> All systems</a>
			<span>Project {pad(data.index + 1)} / {project.year}</span>
			<span>{project.type}</span>
		</nav>

		<p class="kicker">{project.name}</p>
		<h1 class="display" style:view-transition-name="title-{project.slug}">{project.title}</h1>
		<p class="lead summary">{project.summary}</p>
	</header>

	<div class="wrap">
		{#key project.slug}
			<LivePlate {kind} name="plate-{project.slug}" index={project.title} />
		{/key}
	</div>

	<!-- Facts: the spec sheet a reviewer scans first. -->
	<section class="wrap" aria-label="Project facts">
		<dl class="facts">
			<div>
				<dt class="label">Made by</dt>
				<dd>Hwan</dd>
			</div>
			<div>
				<dt class="label">Core stack</dt>
				<dd>{project.tags.join(', ')}</dd>
			</div>
			<div>
				<dt class="label">Licence</dt>
				<dd>{project.licence}</dd>
			</div>
			<div>
				<dt class="label">Source</dt>
				<dd>
					<a class="link" href={project.source} target="_blank" rel="noreferrer">
						GitHub<span class="sr-only"> (opens in a new tab)</span>
						<span class="arrow arrow--diagonal" aria-hidden="true">↗</span>
					</a>
				</dd>
			</div>
		</dl>
	</section>

	<section class="wrap section grid chapter" aria-labelledby="premise">
		<p class="label marker"><span>01</span><span>The premise</span></p>
		<h2 class="h2 body" id="premise" data-reveal>{project.premise}</h2>
	</section>

	<section class="wrap section grid chapter" aria-labelledby="signal">
		<p class="label marker"><span>02</span><span id="signal">Signal before surface</span></p>
		<div class="body" data-reveal>
			<p class="h3">{project.hero.headline}</p>
			<p class="lead copy">{project.hero.subheadline}</p>
		</div>
	</section>

	<section class="wrap section" aria-label="In numbers">
		<ul class="kpis" role="list">
			{#each project.figures as figure, index}
				<li data-reveal>
					<span class="label">{pad(index + 1)}</span>
					<strong class="tabular">{figure.value}</strong>
					<span class="secondary">{figure.label}</span>
				</li>
			{/each}
		</ul>
	</section>

	<section class="wrap section" aria-labelledby="process">
		<div class="grid chapter">
			<p class="label marker"><span>03—05</span><span>From intent to system</span></p>
			<h2 class="h2 body" id="process" data-reveal>Three parts.<br />One coherent idea.</h2>
		</div>

		<ol class="rows" role="list">
			{#each project.chapters as chapter, index (chapter.id)}
				<li class="grid row" data-reveal>
					<span class="label row-index">{pad(index + 1)}</span>
					<div class="row-title">
						<p class="label">{chapter.id}</p>
						<h3 class="h4">{chapter.title}</h3>
					</div>
					<p class="secondary row-copy">{chapter.description}</p>
				</li>
			{/each}
		</ol>
	</section>

	<section class="wrap section" aria-labelledby="system">
		<div class="system">
			<div class="system-copy" data-reveal>
				<p class="label">Built as a system, not a scene.</p>
				<h2 class="h2" id="system">
					Every expressive choice has a quieter technical decision beneath it.
				</h2>
			</div>
			<ol class="system-spec" role="list">
				{#each project.system as line, index}
					<li data-reveal>
						<span class="label">{pad(index + 1)}</span>
						<p>{line}</p>
					</li>
				{/each}
			</ol>
		</div>
	</section>

	<section class="wrap section grid chapter" aria-labelledby="checks">
		<p class="label marker"><span>06</span><span id="checks">What is checked</span></p>
		<ol class="body checks" role="list">
			{#each project.checks as check, index}
				<li data-reveal>
					<span class="label">{pad(index + 1)}</span>
					<p class="h4">{check}</p>
				</li>
			{/each}
		</ol>
	</section>

	<nav class="wrap section" aria-label="Next project">
		<a class="next plate-host" href="/work/{data.next.slug}">
			<span class="label">Next system</span>
			<span class="display next-title" style:view-transition-name="title-{data.next.slug}">
				{data.next.title}<span class="arrow" aria-hidden="true">→</span>
			</span>
			<span class="secondary">{data.next.summary}</span>
		</a>
	</nav>
</article>

<style>
	.hero {
		padding-block: var(--space-6) var(--space-8);
	}

	.crumbs > * {
		grid-column: span 4;
	}

	.crumbs > :last-child {
		text-align: right;
	}

	.crumbs a {
		color: var(--fg);
		transition: color var(--duration-2) var(--ease-out);
	}

	.crumbs a:hover {
		color: var(--accent);
	}

	a:hover > .back {
		transform: translateX(-3px);
	}

	.kicker {
		margin-top: clamp(4rem, 2rem + 7vw, 9rem);
		color: var(--fg-2);
		font-size: var(--text-lead);
		letter-spacing: -0.016em;
	}

	h1 {
		margin-top: var(--space-3);
	}

	.summary {
		max-width: 30em;
		margin-top: var(--space-6);
		animation: rise var(--duration-4) var(--ease-out) 80ms both;
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(1rem);
		}
	}

	/* Facts ---------------------------------------------------------------- */

	.facts {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: var(--gutter);
		margin-top: var(--space-6);
	}

	.facts div {
		padding-top: var(--space-4);
		border-top: var(--hairline) solid var(--line);
	}

	.facts dd {
		margin-top: var(--space-2);
		color: var(--fg);
	}

	/* Chapters ------------------------------------------------------------- */

	.chapter {
		row-gap: var(--space-5);
	}

	.marker {
		grid-column: 1 / span 3;
		display: flex;
		gap: var(--space-4);
		padding-top: 0.6em;
	}

	.body {
		grid-column: 4 / -1;
	}

	h2.body {
		max-width: 20ch;
	}

	.copy {
		max-width: 34em;
		margin-top: var(--space-5);
	}

	.kpis {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--gutter);
	}

	.kpis li {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		padding-top: var(--space-5);
		border-top: var(--hairline) solid var(--fg);
	}

	.kpis strong {
		font-size: var(--text-h2);
		font-weight: 600;
		letter-spacing: var(--track-h2);
		line-height: 1;
	}

	.rows {
		margin-top: var(--space-8);
		border-top: var(--hairline) solid var(--line);
	}

	.row {
		padding-block: var(--space-6);
		border-bottom: var(--hairline) solid var(--line);
		row-gap: var(--space-3);
	}

	.row-index {
		grid-column: 1 / span 3;
		padding-top: 0.35em;
	}

	.row-title {
		grid-column: 4 / span 4;
	}

	.row-title .label {
		margin-bottom: var(--space-2);
	}

	.row-copy {
		grid-column: 8 / -1;
	}

	/* System --------------------------------------------------------------- */

	.system {
		padding: clamp(2rem, 1rem + 4vw, 5rem);
		border-radius: var(--radius-l);
		background: var(--bg-raised);
	}

	.system-copy h2 {
		max-width: 18ch;
		margin-top: var(--space-5);
	}

	.system-spec {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: var(--gutter);
		margin-top: var(--space-9);
	}

	.system-spec li {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		padding-top: var(--space-4);
		border-top: var(--hairline) solid var(--line-strong);
	}

	.checks li {
		display: grid;
		grid-template-columns: 3rem 1fr;
		align-items: baseline;
		padding-block: var(--space-5);
		border-bottom: var(--hairline) solid var(--line);
	}

	.checks li:first-child {
		border-top: var(--hairline) solid var(--line);
	}

	.checks .h4 {
		font-weight: 500;
	}

	/* Next ----------------------------------------------------------------- */

	.next {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		padding-top: var(--space-6);
		border-top: var(--hairline) solid var(--fg);
	}

	.next-title {
		display: flex;
		align-items: baseline;
		gap: 0.15em;
		transition: color var(--duration-3) var(--ease-out);
	}

	.next-title .arrow {
		font-size: 0.5em;
		font-weight: 400;
	}

	.next:hover .next-title {
		color: var(--accent);
	}

	.next:hover .next-title .arrow {
		transform: translateX(0.15em);
	}

	@media (max-width: 63.99rem) {
		.facts {
			grid-template-columns: repeat(2, 1fr);
			row-gap: var(--space-5);
		}

		.marker,
		.body,
		.row-index,
		.row-title,
		.row-copy {
			grid-column: 1 / -1;
		}

		.kpis {
			grid-template-columns: 1fr;
			row-gap: var(--space-6);
		}

		.system-spec {
			grid-template-columns: repeat(2, 1fr);
			row-gap: var(--space-6);
		}
	}

	@media (max-width: 47.99rem) {
		.crumbs > :not(:first-child) {
			display: none;
		}

		.crumbs > :first-child {
			grid-column: 1 / -1;
		}

		.facts,
		.system-spec {
			grid-template-columns: 1fr;
		}
	}
</style>
