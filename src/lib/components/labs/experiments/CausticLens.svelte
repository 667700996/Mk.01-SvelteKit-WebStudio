<!--
	Caustic Lens — one light, two ways to make it say a word.

	Through: a pane of clear glass gathers the light into the word. Around: a solid
	on a turntable stands in its way, and every time the table stops, its shadow is
	another word. Either is worked out from the words alone, then checked.
-->
<script lang="ts">
	import { follow, say } from '../address';
	import Glass from '../caustic/Glass.svelte';
	import Shadow from '../caustic/Shadow.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import { lastWord } from '../word';

	type Way = 'through' | 'around';
	const ways = [
		{ value: 'through', label: 'Through glass' },
		{ value: 'around', label: 'Around a solid' }
	] as const;
	let way = $state<Way>('through');
	// A link can open the other one: /labs/caustic-lens#shadow
	follow((said, first) => {
		if (said.shadow !== undefined) way = 'around';
		else if (!first) way = 'through';
	});
	function turnTo(next: Way) {
		way = next;
		say({ shadow: next === 'around' ? '' : undefined, word: lastWord() || undefined, second: undefined, third: undefined });
	}
</script>

{#snippet picker()}
	<Segmented name="cl-way" legend="Light goes" options={ways} bind:value={() => way, turnTo} />
{/snippet}

{#if way === 'through'}
	<Glass {picker} />
{:else}
	<Shadow {picker} />
{/if}
