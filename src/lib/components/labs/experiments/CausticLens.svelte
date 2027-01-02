<!--
	Caustic Lens — three things in the way of light: a lens, a solid and a hologram. Each is worked
	out from the words alone, then checked.
-->
<script lang="ts">
	import { follow, say } from '../address';
	import Glass from '../caustic/Glass.svelte';
	import Hologram from '../caustic/Hologram.svelte';
	import Shadow from '../caustic/Shadow.svelte';
	import Segmented from '../controls/Segmented.svelte';
	import { lastWord } from '../word';

	type Way = 'through' | 'around' | 'waves';
	const ways = [
		{ value: 'through', label: 'A lens' },
		{ value: 'around', label: 'A solid' },
		{ value: 'waves', label: 'A hologram' }
	] as const;
	let way = $state<Way>('through');
	follow((said, first) => {
		if (said.shadow !== undefined) way = 'around';
		else if (said.hologram !== undefined) way = 'waves';
		else if (!first) way = 'through';
	});
	function turnTo(next: Way) {
		way = next;
		say({
			shadow: next === 'around' ? '' : undefined,
			hologram: next === 'waves' ? '' : undefined,
			word: lastWord() || undefined,
			second: undefined,
			third: undefined,
			rest: undefined
		});
	}
</script>

{#snippet picker()}
	<Segmented name="cl-way" legend="Light meets" options={ways} bind:value={() => way, turnTo} />
{/snippet}

{#if way === 'through'}
	<Glass {picker} />
{:else if way === 'around'}
	<Shadow {picker} />
{:else}
	<Hologram {picker} />
{/if}
