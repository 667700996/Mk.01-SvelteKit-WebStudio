<!-- The journal's categories, and how many entries each has. -->
<script lang="ts">
	interface Props {
		categories: { slug: string; name: string; count: number }[];
		/** The category on show, if it is one. */
		current: string | null;
		/** The address of a category, or of all with `null`. */
		hrefOf: (slug: string | null) => string;
		/** A bar of its own, always one line. Otherwise it wraps where there is room. */
		bar?: boolean;
	}

	let { categories, current, hrefOf, bar = false }: Props = $props();
</script>

<nav class:bar aria-label="Categories">
	<ul role="list">
		<li><a href={hrefOf(null)} aria-current={!current ? 'page' : undefined}>All</a></li>
		{#each categories as entry (entry.slug)}
			<li>
				<a href={hrefOf(entry.slug)} aria-current={current === entry.slug ? 'page' : undefined}>
					{entry.name}
					<span class="count tabular">{entry.count}</span>
				</a>
			</li>
		{/each}
	</ul>
</nav>

<style>
	nav {
		max-width: 100%;
	}

	.bar {
		padding-block: var(--space-3);
		margin-bottom: var(--space-7);
		border-top: var(--hairline) solid var(--fg);
		border-bottom: var(--hairline) solid var(--line);
	}

	nav ul {
		display: flex;
		gap: var(--space-1);
		margin-left: calc(var(--space-3) * -1);
		overflow-x: auto;
		scrollbar-width: none;
		padding-right: var(--space-6);
		mask-image: linear-gradient(to right, #000 calc(100% - 2.5rem), transparent);
	}

	a {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 2.75rem;
		padding: 0 var(--space-3);
		border-radius: 999px;
		color: var(--fg-2);
		font-size: var(--text-small);
		transition:
			color var(--duration-2) var(--ease-out),
			background-color var(--duration-2) var(--ease-out);
	}

	.bar a {
		white-space: nowrap;
		transition: color var(--duration-2) var(--ease-out);
	}

	a:hover {
		color: var(--fg);
	}

	a[aria-current='page'] {
		background: var(--bg-raised);
		color: var(--fg);
		box-shadow: inset 0 0 0 var(--hairline) var(--line);
	}

	.count {
		color: var(--fg-3);
		font-family: var(--font-mono);
		font-size: var(--text-label);
	}

	@media not (max-width: 47.99rem) {
		nav:not(.bar) ul {
			flex-wrap: wrap;
			overflow-x: visible;
			padding-right: 0;
			mask-image: none;
		}
	}
</style>
