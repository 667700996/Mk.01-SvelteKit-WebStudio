<script lang="ts">
	import Categories from '$lib/components/journal/Categories.svelte';
	import PostIndex from '$lib/components/journal/PostIndex.svelte';
	import PageHeader from '$lib/components/ui/PageHeader.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const count = $derived(
		`${data.posts.length} ${data.posts.length === 1 ? 'entry' : 'entries'} in this category.`
	);
</script>

<PageHeader label="Journal / Category" title={data.category.name} lead={count} />

<div class="wrap">
	<Categories
		categories={data.categories}
		current={data.category.slug}
		hrefOf={(slug) => (slug ? `/blog/category/${slug}` : '/blog')}
		bar
	/>

	<PostIndex posts={data.posts} headingLevel={2} />

	<p class="back">
		<a class="link" href="/blog"><span class="arrow" aria-hidden="true">←</span> Back to the journal</a>
	</p>
</div>

<style>
	.back {
		margin-top: var(--space-7);
	}

	.back a:hover .arrow {
		transform: translateX(-3px);
	}
</style>
