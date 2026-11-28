<!-- The same three dice occupy these squares in setup, in a live game and in the workbench. -->
<script module>
	/** @typedef {Object} IlluminatiDiceOwnProps
 * @property {import('../../civ-card.js').CivCardView['marks']} [marks]
 */
	/** @typedef {IlluminatiDiceOwnProps & import('svelte/elements').HTMLAttributes<HTMLElement>} IlluminatiDiceProps */
	/** @example <IlluminatiDice /> */
</script>

<script>
	import CardSlot from './CardSlot.svelte';
	import { artUrl } from '../../ui.js';
	/** @type {IlluminatiDiceProps} */
	let { marks , ...attr } = $props();
	const dice = [
		{ id: 'black', name: 'Black conquer' },
		{ id: 'red', name: 'Red conquer' },
		{ id: 'science', name: 'Science' },
	];
</script>

<p {...attr} class="rg-illuminati-dice {attr.class ?? ''}">
	At setup, draw 3 tapestry cards and keep 1. Place these three dice on your
	mat.
	{#if marks && !['black', 'red', 'science'].some(id => marks['die-' + id]?.includes('token'))}No die here.{/if}
</p>
<div class="rg-illuminati-dice--dice">
	{#each dice as die (die.id)}
		{@const present =
			marks === undefined || !!marks['die-' + die.id]?.includes('token')}
		<div>
			<CardSlot
				size={62}
				label={die.name + (present ? ' die on mat' : ' die off mat')}>
				{#if present}<img
						src={artUrl('die/' + die.id + '-body')}
						alt="" />{/if}
			</CardSlot>
			<span>{die.name}</span>
		</div>
	{/each}
</div>

<style>
	p {
		margin: 0 0 var(--space-4);
	}
	.rg-illuminati-dice--dice {
		display: flex;
		justify-content: space-evenly;
		gap: var(--space-3);
		margin-bottom: var(--space-6);
	}
	.rg-illuminati-dice--dice > div {
		display: grid;
		justify-items: center;
		gap: var(--space-2);
		font-size: var(--font-size-sm);
	}
	img {
		width: 36px;
		height: 36px;
		image-rendering: pixelated;
	}
</style>
