<!-- How far that has got which can be asked for beside the search. -->
<script lang="ts">
	import { BUILT, REAL } from '$lib/engine/linkage/judge';
	import { ALL } from '$lib/engine/linkage/points';
	import type { LinkageStatus } from '$lib/engine/linkage/scene';
	import { many } from './words';

	let { status }: { status: LinkageStatus | null } = $props();

	const phase = $derived(status?.phase);
	const counts = $derived(status?.counts ?? []);
</script>

<p class="note" style:--lines={6}>
	{#if status?.giving}
		{many(status.giving.tries, 'start')} of {status.giving.of.toLocaleString('en')}. {status.giving.best === null
			? 'No path comes near yet.'
			: `The nearest path so far is ${status.giving.best.toFixed(2)} mm away from the farthest point.`}
	{:else if status?.plain}
		Begun anywhere and made better step by step, {many(status.plain.tries, 'start')} so far:
		{status.plain.best} of the {counts[REAL]} families, in violet, after {status.plain.took.toFixed(1)} s on one
		thread. The search took {status.took.toFixed(1)} s on several.
		{#if status.plain.tries === status.plain.of}
			{(status.plain.best ?? 0) < counts[REAL]
				? `It missed ${counts[REAL] - status.plain.best!}, and it has no way to know.`
				: 'It met them all, but it has no way to know.'}
		{/if}
	{:else if phase === 'counting'}
		When four rounds bring nothing new, the count is over. Nobody told it where that will be.
	{:else if status?.stays}
		From 2,000 starts, none led to points close by that a machine can be built for. That does not prove
		that there are none.
	{:else if status?.own}
		Counted on this device, from one machine that was made up: {status.known
			.at(-1)
			?.toLocaleString('en')} families{status.known.at(-1) === ALL ? ', and no more' : ''}.
	{:else if counts[BUILT]}
		A machine can be built for these points, so they can stay where they are.
	{:else if phase === 'ready'}
		Perhaps they only have to move a little, until a machine can be built that goes through them.
	{/if}
</p>
