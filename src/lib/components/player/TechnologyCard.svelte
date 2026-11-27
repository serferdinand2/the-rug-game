<!-- TechnologyCard: the owner-reviewed horizontal technology frame, drawn from the engine's data (#108). -->
<script module>
	/** @typedef {import('../../cards/game-cards.js').TechnologyCardData} TechnologyCardData */
	/**
	 * Properties of the TechnologyCard component itself.
	 * @typedef {Object} TechnologyCardOwnProps
	 * @property {string} [id] - A tech card id, drawn from the engine's data when `data` is not given
	 * @property {TechnologyCardData} [data] - A card's face, from `techCardData()` in game-cards.js
	 */
	/**
	 * Properties for the TechnologyCard component, including any attributes for its root element.
	 * @typedef {TechnologyCardOwnProps & import('svelte/elements').HTMLAttributes<HTMLDivElement>} TechnologyCardProps
	 * @example
	 * <TechnologyCard id="clocks" />
	 * <TechnologyCard data={techCardData('time-travel')} />
	 */
</script>

<script>
	import CardText from './CardText.svelte';
	import CardBand from './CardBand.svelte';
	import CardEdition from './CardEdition.svelte';
	import { techCardData } from '../../cards/game-cards.js';
	import { landmarkName, trackName } from '../../game-names.js';
	import { artUrl } from '../../ui.js';
	import '../../../styles/card-layouts.css';

	/** @type {TechnologyCardProps} */
	let { id, data, ...attr } = $props();

	const card = $derived(data ?? techCardData(id ?? ''));
</script>

<div
	{...attr}
	class="rg-technology-card {attr.class ?? ''}">
	<div
		class="rg-tech-layout"
		class:rg-tech-layout--flipped={card.flipped}
		aria-label="{card.title} technology card">
		{#if card.flipped}
			<!-- F&F's flipped single-use card (#39), awaiting review: its face dimmed, so it still reads. -->
			<span class="rg-tech-layout--flipped-mark"
				>Flipped · single use spent</span>
		{/if}
		<CardBand
			class="rg-tech-layout--band"
			title={card.title}
			size="medium" />
		<div class="rg-tech-layout--body">
			<img
				class="rg-tech-layout--art"
				src={artUrl(`tech/${card.art}`)}
				alt="" />
			<div class="rg-tech-layout--effects">
				<div
					class="rg-tech-layout--effect"
					title={card.landmark ? card.square : undefined}
					data-landmark={card.landmark}>
					<span
						class="rg-tech-layout--shape rg-tech-layout--shape-square"
						aria-label="Square benefit"></span>
					<div>
						<!-- F&F's single-use square (#39), awaiting review. -->
						<small
							>Square · top row{card.singleUse
								? ' · single use'
								: ''}</small>
						<p><CardText text={card.square} /></p>
					</div>
				</div>
				<div class="rg-tech-layout--effect">
					<span
						class="rg-tech-layout--shape rg-tech-layout--shape-circle"
						aria-label="Circle benefit"></span>
					<div>
						<small>Circle · middle row</small>
						<p><CardText text={card.circle} /></p>
					</div>
				</div>
			</div>
		</div>
		<div class="rg-tech-layout--conditions">
			<span
				class="rg-tech-layout--condition"
				class:rg-tech-layout--condition-innovation-market={card.innovationRow ===
					'market'}
				class:rg-tech-layout--condition-innovation-house={card.innovationRow ===
					'house'}
				class:rg-tech-layout--condition-innovation-farm={card.innovationRow ===
					'farm'}
				class:rg-tech-layout--condition-innovation-armory={card.innovationRow ===
					'armory'}>
				{#if card.innovation}
					<b class="rg-tech-layout--innovation-name"
						>{card.innovation}</b>
					<b>uncovered</b>
				{:else if card.prerequisite === 'landmark' && card.held}
					<img
						src={artUrl(`landmark/${card.held}`)}
						alt="" /><b
						>Holds the <CardText
							text={landmarkName(card.held)} /></b>
				{:else if card.prerequisite === 'landmark'}
					<b>A landmark on this card</b>
				{:else if card.prerequisite === 'none'}
					<b>No prerequisite</b>
				{:else if card.prerequisite === 'charmOrFive'}
					<!-- F&F's prerequisite (#39), awaiting review. -->
					<b>A charmed card played, or income turn 5</b>
				{:else if card.track}
					<img
						src={artUrl(`track/${card.track}`)}
						alt="" /><b
						class="rg-tech-layout--track rg-tech-layout--track-{card.track}"
						><CardText text={trackName(card.track)} /></b
					><b>{card.level}</b>
				{/if}
			</span>
			<span class="rg-tech-layout--condition"
				><i
					class="rg-tech-layout--shape rg-tech-layout--shape-square"
					aria-hidden="true"></i
				><b>Top row</b></span>
		</div>
		<footer class="rg-tech-layout--footer">
			<CardEdition code={card.edition ?? 'base'} />
		</footer>
	</div>
</div>
