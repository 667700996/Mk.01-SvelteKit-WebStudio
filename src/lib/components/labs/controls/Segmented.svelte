<!-- A radio group drawn as a segmented control. Arrow keys move between options natively. -->
<script lang="ts" generics="T extends string">
	import { tick } from 'svelte';

	let {
		name,
		legend,
		options,
		value = $bindable()
	}: {
		name: string;
		legend: string;
		options: readonly { value: T; label: string }[];
		value: T;
	} = $props();

	/** A choice may put another panel here, with the same choice in it. The focus goes along. */
	const chosen = () =>
		tick().then(() => {
			if (document.activeElement === document.body)
				document.querySelector<HTMLElement>(`input[name='${name}']:checked`)?.focus();
		});
</script>

<fieldset class="control">
	<legend>{legend}</legend>
	<div class="segmented" style:--count={options.length}>
		{#each options as option (option.value)}
			<label>
				<input type="radio" {name} value={option.value} bind:group={value} onchange={chosen} />
				<span>{option.label}</span>
			</label>
		{/each}
	</div>
</fieldset>

<style>
	fieldset {
		min-inline-size: 0;
		margin: 0;
		border: 0;
		padding: 0;
	}

	legend {
		float: left;
		width: 100%;
		padding: 0;
		margin-bottom: var(--space-3);
		font-size: var(--text-small);
		font-weight: 520;
	}

	.segmented {
		clear: both;
		display: grid;
		grid-template-columns: repeat(var(--count), 1fr);
		padding: 2px;
		border: var(--hairline) solid var(--line);
		border-radius: 999px;
	}

	label {
		position: relative;
	}

	input {
		position: absolute;
		inset: 0;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}

	span {
		display: block;
		padding: var(--space-1) 0;
		border-radius: 999px;
		color: var(--fg-3);
		font-size: 0.8125rem;
		text-align: center;
		white-space: nowrap;
		transition:
			background-color var(--duration-2) var(--ease-out),
			color var(--duration-2) var(--ease-out);
	}

	@media (pointer: coarse) {
		span {
			padding-block: var(--space-2);
		}
	}

	label:hover span {
		color: var(--fg);
	}

	input:checked + span {
		background: var(--bg-raised);
		box-shadow: inset 0 0 0 var(--hairline) var(--line);
		color: var(--fg);
	}

	/* Forced colours drop the background, which is all that marks the choice. */
	@media (forced-colors: active) {
		input:checked + span {
			background: Highlight;
			color: HighlightText;
			forced-color-adjust: none;
		}
	}

	input:focus-visible + span {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}
</style>
