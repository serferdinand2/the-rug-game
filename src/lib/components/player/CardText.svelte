<!-- CardText displays card information. -->
<script module>
	/** @typedef {{text?:string}} CardTextOwnProps */
	/** @typedef {CardTextOwnProps & import('svelte/elements').HTMLAttributes<HTMLElement>} CardTextProps */
	/** @example <CardText /> */
</script>

<script>
	import { cardTextParts } from '../../cards/card-text-parts.js';
	/** @type {CardTextProps} */
	let { text = '' , ...attr } = $props();
	const parts = $derived(cardTextParts(text));
	/** @type {Record<string,string>} */
	const trackColors = { exploration: 'var(--card-exploration-text)', technology: 'var(--card-technology-text)', science: 'var(--card-science-text)', military: 'var(--card-military-text)', arts: 'var(--card-arts-text)' };
</script>

<span {...attr} class="rg-card-text {attr.class ?? ''}">
{#each parts as part}{#if part.named}<span
			class="rg-card-text--name"
			class:rg-card-text--track={!!part.track}
			data-track={part.track}
			style:--track-glow={part.track ? `var(--${part.track})` : undefined}
			style:color={part.track
				? trackColors[part.track]
				: undefined}>{part.text}</span
		>{:else}{part.text}{/if}{/each}</span>

<style>
	.rg-card-text--name {
		font-family: var(--font-title);
	}
	.rg-card-text--track {
		white-space: nowrap;

		font-weight: var(--weight-bold);
		text-shadow:
			0 0 3px color-mix(in srgb, var(--track-glow) 70%, transparent),
			0 0 7px color-mix(in srgb, var(--track-glow) 40%, transparent);
	}
	:global(.rg-card-slot) .rg-card-text--track,
	:global(.rg-card-placement-rows--track) .rg-card-text--track {
		font-size: var(--font-size-card-track-fit);
	}
	.rg-card-text--track[data-track='exploration'] {
		--track-name-width: 7.65;
	}
	.rg-card-text--track[data-track='technology'] {
		--track-name-width: 7.7;
	}
	.rg-card-text--track[data-track='science'] {
		--track-name-width: 4.7;
	}
	.rg-card-text--track[data-track='military'] {
		--track-name-width: 5.1;
	}
	.rg-card-text--track[data-track='arts'] {
		--track-name-width: 3.1;
	}
</style>
