<!--
	What a lab made, standing still: photographed by docs/tools/lab-stills.mjs in both themes. Only
	the one that fits is loaded. A name beside it says what it is, so screen readers hear nothing.
-->
<script lang="ts" module>
	const files: Record<string, string> = import.meta.glob('../../assets/stills/*.webp', {
		eager: true,
		query: '?url',
		import: 'default'
	});
	const still = (name: string, theme: 'light' | 'dark') =>
		files[`../../assets/stills/${name}-${theme}.webp`];
</script>

<script lang="ts">
	let { name, caption }: { name: string; caption?: string } = $props();
</script>

<figure class="still" aria-hidden="true">
	{#each ['light', 'dark'] as const as theme (theme)}
		<img class={theme} src={still(name, theme)} alt="" width="720" height="450" loading="lazy" />
	{/each}
	{#if caption}<figcaption class="label">{caption}</figcaption>{/if}
</figure>

<style>
	figure {
		position: relative;
		overflow: hidden;
		border-radius: var(--radius-l);
		background: var(--bg-raised);
	}

	img {
		width: 100%;
		height: auto;
	}

	.dark,
	:global(:root[data-theme='dark']) .light {
		display: none;
	}

	:global(:root[data-theme='dark']) .dark {
		display: block;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .light {
			display: none;
		}

		:global(:root:not([data-theme='light'])) .dark {
			display: block;
		}
	}

	figcaption {
		position: absolute;
		inset: auto var(--space-5) var(--space-4);
	}

	@container (max-width: 26rem) {
		figcaption {
			display: none;
		}
	}
</style>
