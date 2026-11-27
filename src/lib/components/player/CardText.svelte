<script>
	import { cardTextParts } from '../../cards/card-text-parts.js';
	/** @type {{text?:string}} */
	let { text = '' } = $props();
	const parts = $derived(cardTextParts(text));
</script>

{#each parts as part}{#if part.named}<span
			class="name"
			class:track={!!part.track}
			data-track={part.track}
			style:--track-glow={part.track ? `var(--${part.track})` : undefined}
			style:color={part.track
				? `var(--card-${part.track}-text)`
				: undefined}>{part.text}</span
		>{:else}{part.text}{/if}{/each}

<style>
	.name {
		font-family: var(--font-title);
	}
	.track {
		white-space: nowrap;

		font-weight: var(--weight-bold);
		text-shadow:
			0 0 3px color-mix(in srgb, var(--track-glow) 70%, transparent),
			0 0 7px color-mix(in srgb, var(--track-glow) 40%, transparent);
	}
	:global(.rg-card-slot) .track,
	:global(.rg-card-placement-rows--track) .track {
		font-size: var(--font-size-card-track-fit);
	}
	.track[data-track='exploration'] {
		--track-name-width: 7.65;
	}
	.track[data-track='technology'] {
		--track-name-width: 7.7;
	}
	.track[data-track='science'] {
		--track-name-width: 4.7;
	}
	.track[data-track='military'] {
		--track-name-width: 5.1;
	}
	.track[data-track='arts'] {
		--track-name-width: 3.1;
	}
</style>
