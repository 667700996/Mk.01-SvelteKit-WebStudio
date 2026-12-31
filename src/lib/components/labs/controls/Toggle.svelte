<!-- A native checkbox with the switch role: keyboard, forms and screen readers for free. -->
<script lang="ts">
	let { id, label, checked = $bindable() }: { id: string; label: string; checked: boolean } =
		$props();
</script>

<div class="control row">
	<label for={id}>{label}</label>
	<input {id} class="switch" type="checkbox" role="switch" bind:checked />
</div>

<style>
	.row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-3);
	}

	label {
		font-size: var(--text-small);
		font-weight: 520;
	}

	.switch {
		position: relative;
		flex: none;
		width: 2.5rem;
		height: 1.5rem;
		margin: 0;
		border-radius: 999px;
		background: var(--line-control);
		appearance: none;
		-webkit-appearance: none;
		cursor: pointer;
		transition: background-color var(--duration-2) var(--ease-out);
	}

	.switch::after {
		content: '';
		position: absolute;
		top: 2px;
		left: 2px;
		width: calc(1.5rem - 4px);
		height: calc(1.5rem - 4px);
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 1px 2px rgb(0 0 0 / 0.2);
		transition: translate var(--duration-3) var(--ease-spring);
	}

	.switch:checked {
		background: var(--fg);
	}

	.switch:checked::after {
		translate: 1rem 0;
		background: var(--bg);
	}

	/* Forced colours drop the backgrounds, which are all there is to see. */
	@media (forced-colors: active) {
		.switch {
			border: 1px solid ButtonText;
		}

		.switch::after {
			top: 1px;
			left: 1px;
			background: ButtonText;
			forced-color-adjust: none;
		}

		.switch:checked {
			background: Highlight;
			forced-color-adjust: none;
		}

		.switch:checked::after {
			background: HighlightText;
		}
	}
</style>
