<!-- A field for a formula that is as tall as the formula needs: none of it is ever out of sight. -->
<script lang="ts">
	let {
		id,
		value = $bindable(),
		placeholder = '',
		note,
		broken = false,
		onfocus
	}: {
		id: string;
		value: string;
		placeholder?: string;
		/** The id of what is said about it. */
		note?: string;
		broken?: boolean;
		onfocus?: () => void;
	} = $props();

	/** A formula has no lines of its own, so Enter is not for a new one. */
	function onkeydown(event: KeyboardEvent & { currentTarget: HTMLTextAreaElement }) {
		if (event.key !== 'Enter') return;
		event.preventDefault();
		event.currentTarget.form?.requestSubmit();
	}
</script>

<!-- The same text again, out of sight, in the same place: it gives the field its height. -->
<div class="field" data-text="{value || placeholder} ">
	<textarea
		{id}
		bind:value
		{placeholder}
		rows="1"
		spellcheck="false"
		autocomplete="off"
		aria-invalid={broken}
		aria-describedby={note}
		{onfocus}
		{onkeydown}
	></textarea>
</div>

<style>
	.field {
		display: grid;
		min-width: 0;
	}

	.field::after {
		content: attr(data-text);
		visibility: hidden;
	}

	textarea,
	.field::after {
		grid-area: 1 / 1;
		width: 100%;
		min-width: 0;
		margin: 0;
		padding: var(--space-1) var(--space-2);
		border: var(--hairline) solid transparent;
		border-radius: var(--radius-s);
		background: transparent;
		color: var(--fg);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		line-height: 1.5;
		letter-spacing: 0;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	textarea {
		resize: none;
		overflow: hidden;
	}

	textarea:hover {
		border-color: var(--line);
	}

	textarea:focus {
		border-color: var(--line-control);
		background: var(--bg);
		outline: 2px solid var(--accent);
		outline-offset: -1px;
	}

	textarea[aria-invalid='true'] {
		border-color: color-mix(in oklab, var(--danger) 50%, transparent);
	}
</style>
