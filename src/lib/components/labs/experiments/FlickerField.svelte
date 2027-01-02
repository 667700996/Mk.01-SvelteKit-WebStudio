<!-- Flicker Field — a word as something alive: grown by cells, by Life, or by two reagents. -->
<script lang="ts">
	import { follow, say } from '../address';
	import Segmented from '../controls/Segmented.svelte';
	import Cells from '../flicker/Cells.svelte';
	import Chemistry from '../flicker/Chemistry.svelte';
	import Life from '../flicker/Life.svelte';
	import { lastWord } from '../word';

	type Show = 'cells' | 'life' | 'chemistry';
	const shows = [
		{ value: 'cells', label: 'Cells' },
		{ value: 'life', label: 'Life' },
		{ value: 'chemistry', label: 'Chemistry' }
	] as const;
	let show = $state<Show>('cells');
	follow((said, first) => {
		if (said.life !== undefined) show = 'life';
		else if (said.chemistry !== undefined) show = 'chemistry';
		else if (!first) show = 'cells';
	});
	function turnTo(next: Show) {
		show = next;
		say({
			life: next === 'life' ? '' : undefined,
			chemistry: next === 'chemistry' ? '' : undefined,
			word: lastWord() || undefined
		});
	}
</script>

{#snippet picker()}
	<Segmented name="ff-show" legend="Grown by" options={shows} bind:value={() => show, turnTo} />
{/snippet}

{#if show === 'cells'}
	<Cells {picker} />
{:else if show === 'life'}
	<Life {picker} />
{:else}
	<Chemistry {picker} />
{/if}
