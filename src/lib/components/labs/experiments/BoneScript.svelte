<!--
	Bone Script — a word for the workshop.

	Bone grows between the letters until the word carries a weight. A machine is
	made of cams and rods, and writes the word when somebody turns its crank.
	Either is worked out from what it should do, then tried on the finished parts,
	and can be saved to be cut.
-->
<script lang="ts">
	import { follow, say } from '../address';
	import Machine from '../bone/Machine.svelte';
	import Plate from '../bone/Plate.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import { lastWord } from '../word';

	type Way = 'bone' | 'machine';
	const ways = [
		{ value: 'bone', label: 'Held by bone' },
		{ value: 'machine', label: 'Written by cams' }
	] as const;
	let way = $state<Way>('bone');
	// A link can open the other one: /labs/bone-script#machine
	follow((said, first) => {
		if (said.machine !== undefined) way = 'machine';
		else if (!first) way = 'bone';
	});
	function turnTo(next: Way) {
		way = next;
		say({ machine: next === 'machine' ? '' : undefined, word: lastWord() || undefined });
	}
</script>

{#snippet picker()}
	<Segmented name="bs-way" legend="The word is" options={ways} bind:value={() => way, turnTo} />
{/snippet}

{#if way === 'bone'}
	<Plate {picker} />
{:else}
	<Machine {picker} />
{/if}
