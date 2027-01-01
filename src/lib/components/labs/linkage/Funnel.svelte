<!--
	How many machines are left when more is asked of them, as steps to choose from: the
	number of each is as long as its bar.
-->
<script lang="ts">
	let {
		legend,
		name,
		steps,
		value,
		onchoose
	}: {
		legend: string;
		name: string;
		/** The count is nothing as long as nobody knows it. */
		steps: readonly { label: string; count: number | null }[];
		value: number;
		onchoose: (step: number) => void;
	} = $props();

	const most = $derived(Math.max(1, ...steps.map(({ count }) => count ?? 0)));
</script>

<fieldset>
	<legend>{legend}</legend>
	{#each steps as { label, count }, i (label)}
		<label class:none={!count} style:--part={(count ?? 0) / most}>
			<input
				type="radio"
				{name}
				value={i}
				checked={i === value}
				disabled={!count}
				onchange={() => onchoose(i)}
			/>
			<span class="what">{label}</span>
			<span class="label tabular">{count ?? '--'}</span>
		</label>
	{/each}
</fieldset>

<style>
	fieldset {
		min-inline-size: 0;
		margin: 0;
		border: 0;
		padding: 0;
	}

	legend {
		padding: 0;
		margin-bottom: var(--space-2);
		font-size: var(--text-small);
		font-weight: 520;
	}

	label {
		position: relative;
		display: flex;
		justify-content: space-between;
		align-items: center;
		min-height: 2.125rem;
		padding-inline: var(--space-3);
		border-radius: var(--radius-s);
		color: var(--fg-2);
		font-size: 0.8125rem;
		isolation: isolate;
		transition: color var(--duration-2) var(--ease-out);
	}

	label::before {
		content: '';
		position: absolute;
		inset: 1px auto 1px 0;
		z-index: -1;
		width: max(3px, 100% * var(--part));
		border-radius: var(--radius-s);
		background: var(--bg-raised);
		transition:
			width var(--duration-3) var(--ease-out),
			background-color var(--duration-2) var(--ease-out);
	}

	label:hover:not(.none),
	label:has(:checked) {
		color: var(--fg);
	}

	label:has(:checked) {
		font-weight: 560;
	}

	label:has(:checked)::before {
		box-shadow: inset 3px 0 0 var(--accent);
	}

	label:has(:focus-visible) {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.none {
		color: var(--fg-3);
	}

	.label {
		color: inherit;
	}

	input {
		position: absolute;
		inset: 0;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}

	input:disabled {
		cursor: default;
	}

	@media (prefers-reduced-motion: reduce) {
		label::before {
			transition: none;
		}
	}

	@media (forced-colors: active) {
		label:has(:checked) {
			outline: 2px solid Highlight;
		}
	}
</style>
