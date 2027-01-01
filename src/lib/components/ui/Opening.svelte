<!--
	How About and Work begin: two notes along the top, a line of introduction, the title, and a
	way down to what follows. The title is the page's own.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		notes,
		kicker,
		title,
		lead,
		href,
		jump
	}: {
		notes: [string, string];
		kicker: string;
		title: Snippet;
		lead: string;
		href: string;
		jump: string;
	} = $props();
</script>

<div class="grid meta label">
	<p>{notes[0]}</p>
	<p>{notes[1]}</p>
</div>
<p class="kicker">{kicker}</p>
{@render title()}
<div class="grid foot">
	<p class="lead">{lead}</p>
	<a class="jump" {href}>
		{jump} <span class="arrow arrow--down" aria-hidden="true">↓</span>
	</a>
</div>

<style>
	.meta p:first-child {
		grid-column: 1 / span 6;
	}

	.meta p:last-child {
		grid-column: 7 / -1;
		text-align: right;
	}

	.kicker {
		margin-top: clamp(4rem, 2rem + 8vw, 10rem);
		color: var(--fg-2);
		font-size: var(--text-lead);
		letter-spacing: -0.016em;
	}

	.foot {
		align-items: end;
		row-gap: var(--space-5);
		margin-top: var(--space-8);
		padding-top: var(--space-5);
		border-top: var(--hairline) solid var(--line);
	}

	.lead {
		grid-column: 1 / span 6;
		max-width: 30em;
	}

	.jump {
		grid-column: 10 / -1;
		justify-self: end;
		font-weight: 520;
	}

	@media (max-width: 47.99rem) {
		.meta p:last-child {
			display: none;
		}

		.meta p:first-child,
		.lead,
		.jump {
			grid-column: 1 / -1;
			justify-self: start;
		}
	}
</style>
