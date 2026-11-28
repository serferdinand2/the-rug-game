<!-- SubmergedCards displays card information. -->
<script module>
	/** @typedef {Object} SubmergedCardsOwnProps
 * @property {number} count
 */
	/** @typedef {SubmergedCardsOwnProps & import('svelte/elements').HTMLAttributes<HTMLElement>} SubmergedCardsProps */
	/** @example <SubmergedCards /> */
</script>

<script>
	import { artUrl } from '../../ui.js';
	/** @type {SubmergedCardsProps} */
	let { count , ...attr } = $props();
</script>

<div {...attr} class="rg-submerged-cards {attr.class ?? ''}">
	<span
		class="rg-submerged-cards--pocket"
		aria-hidden="true"
		>{#if count > 0}<img
				src={artUrl('card-back/tapestry')}
				alt="" />{/if}</span>
	<strong>{count} submerged {count === 1 ? 'card' : 'cards'}</strong>
</div>

<style>
	.rg-submerged-cards--reserve {
		display: flex;
		align-items: center;
		gap: var(--space-6);
		padding-bottom: var(--space-4);
		color: var(--card-accent);
	}
	.rg-submerged-cards--pocket {
		display: flex;
		justify-content: center;
		align-items: flex-start;
		padding-top: var(--space-2);
		width: 62px;
		height: 39px;
		overflow: hidden;
		background: var(--card-filled-slot);
		border-bottom: var(--border-thick) solid var(--card-line-strong);
	}
	img {
		width: 32px;
		height: 52px;
		image-rendering: pixelated;
	}
</style>
