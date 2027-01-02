<!--
	Sense Grid — copies of one picture that agree without a server. Every order tries all that could
	make that fail; One network shows it happen.
-->
<script lang="ts">
	import { Copies } from '$lib/engine/crdt/copies';
	import { follow, say } from '../address';
	import Segmented from '../controls/Segmented.svelte';
	import { ASKED, copyOf } from '../grid/asked';
	import Orders from '../grid/Orders.svelte';
	import Wire from '../grid/Wire.svelte';

	type Mode = 'orders' | 'wire';
	const modes = [
		{ value: 'orders', label: 'Every order' },
		{ value: 'wire', label: 'One network' }
	] as const;
	let mode = $state<Mode>('orders');
	let question = $state(copyOf(ASKED));
	/** Every order plays by itself for those who come without a wish of their own. */
	let showing = $state(false);
	/** What has been drawn outlives a look at the other mode, and so does who drew it. */
	const copies = new Copies(Math.random().toString(36).slice(2, 6), () => performance.now());
	let taken = $state(false);

	// A link can open either: /labs/sense-grid#orders, or #orders=one for one order at a time.
	follow((said, first) => {
		if (said.orders === 'one') mode = 'wire';
		else if (said.orders !== undefined || !first) mode = 'orders';
		showing = first && said.orders === undefined;
	});
	function turnTo(next: Mode) {
		mode = next;
		say({ orders: next === 'wire' ? 'one' : '' });
	}
</script>

{#snippet picker()}
	<Segmented name="sg-mode" legend="Mode" options={modes} bind:value={() => mode, turnTo} />
{/snippet}

{#if mode === 'orders'}
	<Orders {picker} bind:question bind:showing />
{:else}
	<Wire {picker} {copies} bind:taken />
{/if}
