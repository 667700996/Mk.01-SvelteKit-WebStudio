<!-- What can be said of the machine on show, or of the search while there is none. -->
<script lang="ts">
	import { AIR } from '$lib/engine/linkage/build';
	import { LONGEST, WHOLE } from '$lib/engine/linkage/judge';
	import type { LinkageStatus } from '$lib/engine/linkage/scene';
	import { families, long, lostIn, numbered, ofAll } from './words';

	let {
		status,
		paused,
		all
	}: {
		status: LinkageStatus | null;
		/** The browser took the picture away. */
		paused: boolean;
		/** All three machines of the family are on show. */
		all: boolean;
	} = $props();

	const phase = $derived(status?.phase);
	const shown = $derived(status?.shown ?? null);
	const form = $derived(shown?.forms[shown.main]);
	const lost = $derived(lostIn(status));
</script>

<p class="note" style:--lines={6}>
	{#if paused}
		The browser took the picture away. When it comes back, the search begins again.
	{:else if phase === 'counting'}
		One machine was made up: that is the first dot. Led round in a circle, every answer comes back as an
		answer, but not always as the same one:
		<span class="tabular">{status!.known.slice(-9).map((n) => n.toLocaleString('en')).join(' → ')}</span>
	{:else if phase === 'finding' || !status}
		Every dot is a family of three machines that draw one path. All that are known for some other nine
		points are led to these: {ofAll(status?.arrived ?? 0)} are here.
	{:else if phase === 'pulled'}
		{status.along === null
			? 'The machines that were there go along with the point, as long as they can.'
			: `${families(status.along)} of those that were there still ${status.along === 1 ? 'goes' : 'go'} along.`}
		Let it go, and all are looked for again.
	{:else if phase === 'failed'}
		The machines could not be loaded. Count them from nothing instead.
	{:else if status.giving}
		Looking for points close by that a machine can be built for.
	{:else if !shown}
		{lost ? 'No machine was found for these points.' : 'No machine can exist for these points.'}
	{:else}
		{#if status.gave !== null}
			{status.gave < 0.01
				? 'The points are where they were, to a hundredth of a millimetre'
				: `The points have moved by ${status.gave.toFixed(2)} mm at most`}.
		{/if}
		{#if shown.misses.length}
			This one has to be taken apart on the way: put together as it is, its pen never comes to
			{numbered(shown.misses)}. The broken line is where it goes when it is put together the other way.
		{:else if shown.stage === WHOLE}
			Its pen meets all nine in one go, but not one after the other.
		{:else if all}
			Three machines, and one path: whatever four bars draw, two other machines draw as well. The
			parts to save are those of machine {'ABC'[shown.main]}.
		{:else if form?.kind === 'rockers'}
			Its pen meets all nine in order, but no arm of it goes all the way round. No motor can drive it: a
			hand has to lead it.
		{:else if form?.built}
			A motor can turn its blue arm all the way round. No part comes nearer than
			{form.room.toFixed(1)} mm to a pin that goes past it, and none is longer than {LONGEST} mm.
		{:else}
			A motor can turn its blue arm all the way round. But {!form || form.room < 0
				? 'its parts would run into each other'
				: form.room < AIR
					? `two of its parts would pass each other with ${form.room.toFixed(2)} mm of air, and ${AIR} mm is the least`
					: `it is too large to be built here, with a part of ${long(form.longest)}`}.
		{/if}
	{/if}
	{#if lost}
		<strong>Only {ofAll(status!.arrived)} families could be followed to these points.</strong> They lie in
		some special way, as on a line or a circle. Then there may be machines that are not listed here,
		or even no end of them.
	{/if}
</p>
