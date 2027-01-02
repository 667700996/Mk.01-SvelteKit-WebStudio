<!-- Glyph Suite — letters with bodies: grains that are sent, a gas that is not, and drums. -->
<script lang="ts">
	import { follow, say } from '../address';
	import Segmented from '../controls/Segmented.svelte';
	import Drum from '../glyph/Drum.svelte';
	import Marbles from '../glyph/Marbles.svelte';
	import Swarm from '../glyph/Swarm.svelte';
	import { lastWord } from '../word';

	type Mode = 'swarm' | 'marbles' | 'drum';
	const modes = [
		{ value: 'swarm', label: 'Swarm' },
		{ value: 'marbles', label: 'Marbles' },
		{ value: 'drum', label: 'Drum' }
	] as const;
	let mode = $state<Mode>('swarm');
	follow((said, first) => {
		if (said.drum !== undefined) mode = 'drum';
		else if (said.marbles !== undefined) mode = 'marbles';
		else if (!first) mode = 'swarm';
	});
	function turnTo(next: Mode) {
		mode = next;
		say({
			drum: next === 'drum' ? '' : undefined,
			marbles: next === 'marbles' ? '' : undefined,
			word: lastWord() || undefined
		});
	}
</script>

{#snippet picker()}
	<Segmented name="gs-mode" legend="Mode" options={modes} bind:value={() => mode, turnTo} />
{/snippet}

{#if mode === 'swarm'}
	<Swarm {picker} />
{:else if mode === 'marbles'}
	<Marbles {picker} />
{:else}
	<Drum {picker} />
{/if}
