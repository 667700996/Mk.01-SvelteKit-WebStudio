<!--
	Flicker Field — a word as something alive.

	Cells grows it from one cell for each letter. Life looks for what it came from:
	patterns that Conway's rule turns into the word. Chemistry sows it as a seed,
	and lets two reagents decide what becomes of it.
-->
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
	// A link can open another one: /labs/flicker-field#life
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
