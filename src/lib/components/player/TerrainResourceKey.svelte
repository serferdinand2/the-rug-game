<!-- Printed terrain rewards in the same order and with the same mapping used to resolve the card. -->
<script module>
	/** @typedef {Object} TerrainResourceKeyOwnProps */
	/** @typedef {TerrainResourceKeyOwnProps & import('svelte/elements').HTMLAttributes<HTMLElement>} TerrainResourceKeyProps */
	/** @example <TerrainResourceKey /> */
</script>

<script>
	/** @type {TerrainResourceKeyProps} */
	let { ...attr } = $props();
	import { LAND_RESOURCES } from '../../engine/data/territory-tiles.js';
	import { artUrl } from '../../ui.js';
	import ResourceIcon from '../ui/ResourceIcon.svelte';
</script>

<ul {...attr} class="rg-terrain-resource-key {attr.class ?? ''}" aria-label="Resource per land terrain">
	{#each Object.entries(LAND_RESOURCES) as [terrain, resource] (terrain)}
		<li>
			<img
				src={artUrl('terrain/' + terrain)}
				alt="" /><span>{terrain}</span><ResourceIcon
				symbol={resource}
				size="medium" />
		</li>
	{/each}
</ul>

<style>
	ul {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-2) var(--space-4);
		margin: var(--space-5) 0 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		grid-template-columns: 24px minmax(0, 1fr) 24px;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-3);
		background: var(--card-filled-slot);
		color: var(--card-text);
		font-size: var(--font-size-sm);
	}
	li img {
		width: 24px;
		height: 24px;
		image-rendering: pixelated;
	}
	li span {
		text-transform: capitalize;
	}
</style>
