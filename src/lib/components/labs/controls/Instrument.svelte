<!--
	The frame every lab shares: a stage with a heads-up display, and a panel of controls. When the
	stage can't run, or has lost its GPU context, it says so.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		stage,
		controls,
		telemetry,
		hudLeft,
		hudWord,
		hudRight,
		unsupported = null,
		paused = false,
		onreset,
		resetDisabled = false,
		aspect = '16 / 10',
		aspectMobile = '4 / 3.4',
		grows = false,
		label
	}: {
		stage: Snippet;
		controls: Snippet;
		telemetry?: Snippet;
		hudLeft?: string;
		/** What somebody has typed, as they typed it: the rest of the readout is in capitals. */
		hudWord?: string;
		hudRight?: string;
		unsupported?: string | null;
		/** The GPU context was lost; the scene restarts when the browser restores it. */
		paused?: boolean;
		onreset?: () => void;
		resetDisabled?: boolean;
		aspect?: string;
		aspectMobile?: string;
		/** The stage takes its height from what it holds, which can measure the stage's width in cqi. */
		grows?: boolean;
		label: string;
	} = $props();
</script>

<section class="instrument" aria-label={label}>
	<div class="stage" class:grows style:--aspect={aspect} style:--aspect-mobile={aspectMobile}>
		{@render stage()}
		{#if unsupported}
			<div class="unsupported" role="status">
				<p class="label">Can’t run here</p>
				<p>{unsupported}</p>
			</div>
		{:else if paused}
			<div class="unsupported paused" role="status">
				<p class="label">Paused</p>
				<p>The browser took the graphics context away. The scene restarts when it comes back.</p>
			</div>
		{:else if hudLeft || hudRight}
			<div class="hud label" aria-hidden="true">
				<span>{hudLeft}{#if hudWord}&nbsp;/ <span class="word">{hudWord}</span>{/if}</span>
				<span class="tabular">{hudRight}</span>
			</div>
		{/if}
	</div>

	<div class="side">
		<form class="panel" onsubmit={(event) => event.preventDefault()} aria-labelledby="controls-title">
			<div class="panel-head">
				<h2 id="controls-title" class="label">Parameters</h2>
				{#if onreset}
					<button type="button" class="reset label" onclick={onreset} disabled={resetDisabled}>
						Reset
					</button>
				{/if}
			</div>
			<div class="controls">
				{@render controls()}
			</div>
		</form>

		{#if telemetry}
			<section class="panel telemetry" aria-labelledby="telemetry-title">
				<div class="panel-head">
					<h2 id="telemetry-title" class="label">Telemetry</h2>
					<span class="live label" aria-hidden="true"><span class="pulse"></span>Live</span>
				</div>
				{@render telemetry()}
			</section>
		{/if}
	</div>
</section>

<style>
	.instrument {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 20rem;
		gap: var(--gutter);
		align-items: start;
	}

	.stage {
		position: relative;
		aspect-ratio: var(--aspect);
		border-radius: var(--radius-l);
		background: var(--bg-raised);
		overflow: hidden;
		isolation: isolate;
	}

	/* Beside its panel the stage also has to fit under the page's head: a short
	   window makes it wider than its aspect, never taller than the screen. */
	@media (min-width: 64rem) {
		.stage {
			max-height: max(26rem, calc(100svh - 17rem));
			/* A long panel scrolls past it, and what it changes stays in sight. */
			position: sticky;
			top: 5rem;
		}
	}

	.stage :global(canvas) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	/* A canvas takes every finger, unless its lab says otherwise. */
	:where(.stage) :global(canvas) {
		touch-action: none;
		cursor: crosshair;
	}

	.stage.grows {
		aspect-ratio: auto;
		max-height: none;
		container-type: inline-size;
	}

	.hud {
		position: absolute;
		inset: var(--space-3) var(--space-4) auto;
		display: flex;
		justify-content: space-between;
		gap: var(--space-4);
		pointer-events: none;
	}

	/* A veil keeps the readout legible over any frame the scene draws. */
	.hud > span {
		padding: 2px var(--space-2);
		border-radius: var(--radius-s);
		background: var(--veil);
		-webkit-backdrop-filter: blur(10px);
		backdrop-filter: blur(10px);
		color: var(--fg-2);
	}

	.word {
		text-transform: none;
	}

	.unsupported {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		gap: var(--space-2);
		padding: var(--space-6);
		background: var(--bg-raised);
		text-align: center;
	}

	/* The canvas is already blank; whatever else the stage holds stays within reach. */
	.paused {
		background: none;
		pointer-events: none;
	}

	.unsupported p:last-child {
		max-width: 28em;
		color: var(--fg-2);
	}

	.side {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.panel {
		display: flex;
		flex-direction: column;
		border: var(--hairline) solid var(--line);
		border-radius: var(--radius-l);
	}

	.panel-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		min-height: 3.25rem;
		padding: var(--space-3) var(--space-5);
		border-bottom: var(--hairline) solid var(--line);
	}

	.controls > :global(*) {
		padding: var(--space-4) var(--space-5);
		border-bottom: var(--hairline) solid var(--line);
	}

	.controls > :global(*:last-child) {
		border-bottom: 0;
	}

	/* What a lab says under its controls, with room for the longest text: a new one moves nothing. */
	:where(.controls) :global(.note) {
		min-height: calc(var(--lines, 1) * 1lh);
		margin-top: var(--space-3);
		color: var(--fg-2);
		font-size: 0.8125rem;
	}

	.reset {
		padding: var(--space-1) var(--space-3);
		border: var(--hairline) solid var(--line-strong);
		border-radius: 999px;
		background: none;
		color: var(--fg);
		transition:
			border-color var(--duration-2) var(--ease-out),
			opacity var(--duration-2) var(--ease-out);
	}

	.reset:hover:not(:disabled) {
		border-color: var(--fg);
	}

	.reset:disabled {
		opacity: 0.4;
		cursor: default;
	}

	.live {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
	}

	.pulse {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--accent);
		animation: pulse 2.4s var(--ease-in-out) infinite;
	}

	@keyframes pulse {
		50% {
			opacity: 0.35;
		}
	}

	.telemetry :global(dl) {
		display: grid;
		grid-template-columns: 1fr 1fr;
	}

	.telemetry :global(dl > div) {
		padding: var(--space-3) var(--space-5);
		border-bottom: var(--hairline) solid var(--line);
	}

	.telemetry :global(dl > div:nth-child(odd)) {
		border-right: var(--hairline) solid var(--line);
	}

	.telemetry :global(dl > div:nth-last-child(-n + 2):nth-child(odd)),
	.telemetry :global(dl > div:last-child) {
		border-bottom: 0;
	}

	.telemetry :global(dt) {
		color: var(--fg-3);
		font-family: var(--font-mono);
		font-size: var(--text-label);
		letter-spacing: var(--track-label);
		text-transform: uppercase;
	}

	.telemetry :global(dd) {
		margin-top: var(--space-1);
		font-family: var(--font-mono);
		font-size: 0.875rem;
		font-variant-numeric: tabular-nums;
	}

	@media (max-width: 63.99rem) {
		.instrument {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 47.99rem) {
		.stage {
			aspect-ratio: var(--aspect-mobile);
		}
	}
</style>
