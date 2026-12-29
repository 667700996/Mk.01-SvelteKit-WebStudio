<script lang="ts">
	import { statusLabel } from '$modules/labs';
	import { pad } from '$lib/utils/format';

	let { data } = $props();

	const experiment = $derived(data.experiment);
	const Experiment = $derived(data.Experiment);
</script>

<article class="wrap lab">
	<header class="head">
		<nav class="crumbs label" aria-label="Breadcrumb">
			<a href="/labs"><span class="arrow back" aria-hidden="true">←</span> Labs</a>
			<span class="tabular">Experiment {pad(data.index + 1)} / {pad(data.count)}</span>
		</nav>
		<h1 class="h1">{experiment.title}</h1>
		<p class="lead">{experiment.summary}</p>
	</header>

	{#key experiment.slug}
		{#if Experiment}
			<Experiment />
		{:else}
			<p class="failed" role="alert">This experiment failed to load. Reload the page to try again.</p>
		{/if}
	{/key}

	<dl class="details grid">
		<div class="detail detail--wide">
			<dt class="label">Concept</dt>
			<dd class="h4">{experiment.highlight}</dd>
		</div>
		<div class="detail">
			<dt class="label">Status</dt>
			<dd>
				<span class="dot dot--{experiment.status}" aria-hidden="true"></span>
				{statusLabel[experiment.status]}
			</dd>
		</div>
		<div class="detail">
			<dt class="label">Stack</dt>
			<dd>
				<ul role="list">
					{#each experiment.tech as tech}
						<li>{tech}</li>
					{/each}
				</ul>
			</dd>
		</div>
		<div class="detail">
			<dt class="label">Links</dt>
			<dd>
				<ul role="list">
					{#if experiment.links.demo}
						<li>
							<a class="link" href={experiment.links.demo} target="_blank" rel="noreferrer">
								Live demo<span class="sr-only"> (opens in a new tab)</span>
								<span class="arrow arrow--diagonal" aria-hidden="true">↗</span>
							</a>
						</li>
					{/if}
					{#if experiment.links.source}
						<li>
							<a class="link" href={experiment.links.source} target="_blank" rel="noreferrer">
								Source code<span class="sr-only"> (opens in a new tab)</span>
								<span class="arrow arrow--diagonal" aria-hidden="true">↗</span>
							</a>
						</li>
					{/if}
				</ul>
			</dd>
		</div>
	</dl>

	<nav class="pager" aria-label="More experiments">
		<a href="/labs/{data.previous.slug}" rel="prev">
			<span class="label">Previous</span>
			<span class="h4"><span class="arrow back" aria-hidden="true">←</span> {data.previous.title}</span>
		</a>
		<a href="/labs/{data.next.slug}" rel="next" class="next">
			<span class="label">Next</span>
			<span class="h4">{data.next.title} <span class="arrow" aria-hidden="true">→</span></span>
		</a>
	</nav>
</article>

<style>
	/* On a desktop the title and its lead share a row, so the whole stage, and the
	   play bar at its foot, open above the fold. */
	.head {
		padding-block: clamp(2.5rem, 1.5rem + 2.5vw, 4rem) var(--space-6);
	}

	@media (min-width: 64rem) {
		.head {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 28rem);
			column-gap: var(--gutter);
			align-items: end;
			padding-block: var(--space-6);
		}

		.head .crumbs {
			grid-column: 1 / -1;
		}

		.head .lead {
			margin: 0 0 0.35em;
			font-size: 1.0625rem;
		}
	}

	.crumbs {
		display: flex;
		justify-content: space-between;
		gap: var(--space-4);
		margin-bottom: var(--space-6);
	}

	.crumbs a {
		color: var(--fg-2);
		transition: color var(--duration-2) var(--ease-out);
	}

	.crumbs a:hover {
		color: var(--fg);
	}

	.crumbs a:hover .back {
		transform: translateX(-3px);
	}

	h1 {
		max-width: 14ch;
	}

	.lead {
		max-width: 32em;
		margin-top: var(--space-5);
	}

	/* A chunk that did not arrive ------------------------------------------- */

	.failed {
		padding: var(--space-6);
		border: var(--hairline) solid var(--line);
		border-radius: var(--radius-l);
		color: var(--fg-2);
	}

	/* Details ---------------------------------------------------------------- */

	.details {
		margin-top: var(--space-9);
		row-gap: var(--space-6);
		padding-top: var(--space-5);
		border-top: var(--hairline) solid var(--fg);
	}

	.detail {
		grid-column: span 2;
	}

	.detail--wide {
		grid-column: span 6;
	}

	dd {
		margin-top: var(--space-3);
	}

	.detail--wide dd {
		max-width: 22em;
	}

	dd li + li {
		margin-top: var(--space-1);
	}

	.dot {
		display: inline-block;
		width: 7px;
		height: 7px;
		margin-right: var(--space-1);
		border-radius: 50%;
		background: var(--fg);
		vertical-align: 0.1em;
	}

	.dot--production {
		background: var(--accent);
	}

	.dot--archived {
		background: transparent;
		box-shadow: inset 0 0 0 1px var(--fg-3);
	}

	/* Pager ------------------------------------------------------------------ */

	.pager {
		display: grid;
		grid-template-columns: 1fr 1fr;
		margin-top: var(--space-9);
		border-top: var(--hairline) solid var(--line);
	}

	.pager a {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding-top: var(--space-5);
		transition: color var(--duration-2) var(--ease-out);
	}

	.pager a:hover .h4 {
		color: var(--accent);
	}

	.pager .next {
		align-items: flex-end;
		text-align: right;
	}

	.pager .h4 {
		transition: color var(--duration-2) var(--ease-out);
	}

	.pager a:hover .arrow {
		transform: translateX(3px);
	}

	.pager a:hover .arrow.back {
		transform: translateX(-3px);
	}

	@media (max-width: 63.99rem) {
		.detail--wide {
			grid-column: 1 / -1;
		}

		.detail {
			grid-column: span 4;
		}
	}

	@media (max-width: 47.99rem) {
		.detail {
			grid-column: span 6;
		}

		.detail--wide {
			grid-column: 1 / -1;
		}
	}
</style>
