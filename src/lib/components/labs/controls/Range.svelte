<!-- A labelled range with a live readout. Hairline track, filled to the value. -->
<script lang="ts">
	let {
		id,
		label,
		value = $bindable(),
		min,
		max,
		step = 0.01,
		format = (v: number) => v.toFixed(2),
		disabled = false
	}: {
		id: string;
		label: string;
		value: number;
		min: number;
		max: number;
		step?: number;
		format?: (value: number) => string;
		disabled?: boolean;
	} = $props();

	const fill = $derived(`${((value - min) / (max - min)) * 100}%`);
</script>

<div class="control" class:disabled>
	<div class="row">
		<label for={id}>{label}</label>
		<!-- Not live: the slider says its own value, and some move by themselves. -->
		<output for={id} aria-live="off" class="label tabular">{format(value)}</output>
	</div>
	<input {id} type="range" {min} {max} {step} {disabled} bind:value aria-valuetext={format(value)} style:--fill={fill} />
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

	output {
		color: var(--fg);
	}

	.disabled :is(label, output) {
		color: var(--fg-3);
	}

	.disabled input {
		opacity: 0.5;
		cursor: default;
	}

	input {
		--track: 2px;
		width: 100%;
		height: 1.5rem;
		margin: var(--space-2) 0 0;
		background: transparent;
		appearance: none;
		-webkit-appearance: none;
		cursor: pointer;
	}

	input::-webkit-slider-runnable-track {
		height: var(--track);
		border-radius: 1px;
		background: linear-gradient(to right, var(--fg) var(--fill), var(--line-strong) var(--fill));
	}

	input::-moz-range-track {
		height: var(--track);
		border-radius: 1px;
		background: linear-gradient(to right, var(--fg) var(--fill), var(--line-strong) var(--fill));
	}

	input::-webkit-slider-thumb {
		width: 1rem;
		height: 1rem;
		margin-top: calc((var(--track) - 1rem) / 2);
		border: var(--hairline) solid var(--line-control);
		border-radius: 50%;
		background: var(--bg);
		box-shadow: 0 1px 3px rgb(0 0 0 / 0.15);
		-webkit-appearance: none;
		transition: transform var(--duration-1) var(--ease-out);
	}

	input::-moz-range-thumb {
		width: 1rem;
		height: 1rem;
		border: var(--hairline) solid var(--line-control);
		border-radius: 50%;
		background: var(--bg);
		box-shadow: 0 1px 3px rgb(0 0 0 / 0.15);
	}

	input:active::-webkit-slider-thumb {
		transform: scale(1.15);
	}

	input:focus-visible {
		outline-offset: 2px;
	}

	/* Forced colours drop the backgrounds: the track and the thumb get outlines instead. */
	@media (forced-colors: active) {
		input::-webkit-slider-runnable-track {
			outline: 1px solid ButtonText;
		}

		input::-moz-range-track {
			outline: 1px solid ButtonText;
		}

		input::-webkit-slider-thumb {
			border: 2px solid ButtonText;
		}

		input::-moz-range-thumb {
			border: 2px solid ButtonText;
		}
	}
</style>
