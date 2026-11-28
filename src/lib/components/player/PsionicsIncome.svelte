<!-- PsionicsIncome displays card information. -->
<script module>
	/** @typedef {Object} PsionicsIncomeOwnProps */
	/** @typedef {PsionicsIncomeOwnProps & import('svelte/elements').HTMLAttributes<HTMLElement>} PsionicsIncomeProps */
	/** @example <PsionicsIncome /> */
</script>

<script>
	/** @type {PsionicsIncomeProps} */
	let { ...attr } = $props();
	import { artUrl } from '../../ui.js';
	const steps = [
		{
			turn: 2,
			art: 'symbol/territory-tile',
			label: 'Gain a territory tile',
		},
		{ turn: 3, art: 'symbol/tapestry-card', label: 'Gain a tapestry card' },
		{ turn: 4, art: 'symbol/tech-card', label: 'Invent a tech card' },
		{ turn: 5, art: 'symbol/science-die', label: 'Research' },
	];
</script>

<section {...attr} class="rg-psionics-income {attr.class ?? ''}" aria-label="Income turn benefits">
	<strong>START OF YOUR INCOME TURN</strong>
	<ol>
		{#each steps as step (step.turn)}<li>
				<b>{step.turn}</b><img
					src={artUrl(step.art)}
					alt="" /><span>{step.label}</span>
			</li>{/each}
	</ol>
	<p>
		On turn 5, roll the science die and advance with the benefit. You may
		pay for the bonus.
	</p>
</section>

<style>
	section {
		margin-top: var(--space-4);
		padding: var(--space-4);
		background: var(--card-raised);
		border: 1px solid var(--card-line-soft);
	}
	strong {
		font-size: var(--font-size-sm);
		color: var(--card-accent);
	}
	ol {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		margin: var(--space-4) 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: var(--space-2);
		text-align: center;
		padding-inline: var(--space-2);
		font-size: var(--font-size-sm);
	}
	li + li {
		border-left: 1px solid var(--card-line-soft);
	}
	img {
		width: 26px;
		height: 26px;
		image-rendering: pixelated;
		background: var(--card-filled-slot);
		padding: 2px;
	}
	p {
		margin: 0;
		font-size: var(--font-size-sm);
	}
</style>
