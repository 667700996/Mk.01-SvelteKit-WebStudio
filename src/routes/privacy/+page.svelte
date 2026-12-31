<script lang="ts">
	import PageHeader from '$lib/components/ui/PageHeader.svelte';
	import { siteConfig } from '$lib/config/site';

	const rows = [
		{
			term: 'On your device',
			items: [
				'Your choice of a light or dark theme, if you make one (local storage, mk01-theme). Choosing Auto deletes it.',
				'Whether the metrics panel is open (local storage, mk01-hud). Closing the panel deletes it.',
				'Your scroll position on each page, so that the Back button returns to it (session storage). It goes when you close the tab.',
				'A word that you type in a lab. It goes into the page’s address, after the #, so that a reload or a link keeps it. Browsers keep that part to themselves and do not send it.'
			]
		},
		{
			term: 'The contact form',
			items: [
				'What you type goes to this site’s server, which checks it and returns it as an email draft. The server does not store it. You send the email yourself.'
			]
		},
		{
			term: 'Not used',
			items: [
				'Cookies, analytics and third-party scripts. The performance figures are measured in your browser and stay there.'
			]
		}
	];
</script>

<PageHeader
	label="Privacy"
	title="What this site keeps."
	lead="Two settings, your scroll position and a word, all in your own browser."
/>

<section class="wrap" aria-label="Details">
	<dl>
		{#each rows as row (row.term)}
			<div class="grid note">
				<dt class="label">{row.term}</dt>
				<dd class="body">
					{#each row.items as item (item)}<p>{item}</p>{/each}
				</dd>
			</div>
		{/each}
		<div class="grid note">
			<dt class="label">Questions</dt>
			<dd class="body">
				<p>
					<a class="link" href="mailto:{siteConfig.contactEmail}">{siteConfig.contactEmail}</a>
				</p>
			</dd>
		</div>
	</dl>
</section>

<style>
	.note {
		row-gap: var(--space-3);
		padding-block: var(--space-5) var(--space-6);
		border-top: var(--hairline) solid var(--line);
	}

	.note .label {
		grid-column: 1 / span 3;
	}

	.body {
		grid-column: 4 / span 6;
		max-width: var(--measure);
		color: var(--fg-2);
	}

	.body p + p {
		margin-top: var(--space-3);
	}

	@media (max-width: 63.99rem) {
		.note .label,
		.body {
			grid-column: 1 / -1;
		}
	}
</style>
