<!-- TapestryCard: the owner-reviewed portrait, timing and rules frame, drawn from the engine's data (#108). -->
<script module>
	/** @typedef {import('../../cards/game-cards.js').TapestryCardData} TapestryCardData */
	/**
	 * Properties of the TapestryCard component itself.
	 * @typedef {Object} TapestryCardOwnProps
	 * @property {{seat: import('../../ui.js').Seat, name: string} | null} [ally] - Chosen opponent for an active Alliance.
	 * @property {number} [storedSpace] - The space tile reserved by this copy of Generation Ships.
	 * @property {readonly any[]} [held] - Buildings and landmarks on this card in play.
	 * @property {boolean} [previousLayout] - Show the previous layout in the comparison workbench.
	 * @property {string} [id] - A tapestry card id, drawn from the engine's data when `data` is not given; each trap copy is the trap
	 * @property {TapestryCardData} [data] - A card's face, from `tapestryCardData()` in game-cards.js, or a card the engine doesn't have yet
	 */
	/**
	 * Properties for the TapestryCard component, including any attributes for its root element.
	 * @typedef {TapestryCardOwnProps & import('svelte/elements').HTMLAttributes<HTMLDivElement>} TapestryCardProps
	 * @example
	 * <TapestryCard id="academia" />
	 * <TapestryCard data={tapestryCardData('dark-ages')} />
	 */
</script>

<script>
	import CardText from './CardText.svelte';
	import PlotCardGrid from './PlotCardGrid.svelte';
	import { heldPlotCard } from '../../area/placement-targets.js';
	import CardRuleRows from './CardRuleRows.svelte';
	import { printedRuleRows, RULE_LAYOUTS } from '../../cards/rule-layouts.js';
	import CardBand from './CardBand.svelte';
	import CardEdition from './CardEdition.svelte';
	import {
		tapestryCardData,
		tapestryTiming,
	} from '../../cards/game-cards.js';
	import { artUrl } from '../../ui.js';
	import '../../../styles/card-layouts.css';

	/** @type {TapestryCardProps} */
	let {
		id,
		data,
		ally = null,
		storedSpace,
		held = [],
		previousLayout = false,
		...attr
	} = $props();

	const card = $derived(data ?? tapestryCardData(id ?? ''));
	const layout = $derived(
		previousLayout ? undefined : RULE_LAYOUTS[card.art]
	);
	const plot = $derived(layout ? heldPlotCard(card.art, held) : null);
	const incomeRow = $derived(
		!previousLayout && card.note?.startsWith('Played as a tapestry card')
			? {
					title: card.note.startsWith(
						'Played as a tapestry card, This Era:'
					)
						? 'Played as a tapestry · This Era'
						: 'Play as a tapestry on your income turn',
					text: card.note
						.replace(
							/^Played as a tapestry card(?: on an income turn|, This Era): /i,
							''
						)
						.replace(/^./, (c) => c.toUpperCase()),
					symbols: layout?.incomeSymbols ?? [],
					treatment: /** @type {const} */ ('outcome'),
				}
			: null
	);
	const rows = $derived(
		layout?.rows ?? (previousLayout ? [] : printedRuleRows(card.copy))
	);
	const timing = $derived(tapestryTiming(card));
</script>

<div
	{...attr}
	class="rg-tapestry-card {attr.class ?? ''}">
	<div
		class="rg-tapestry-layout"
		class:rg-tapestry-layout--trap={card.trap}
		aria-label="{card.title} tapestry card">
		<CardBand
			class="rg-tapestry-layout--band"
			title={card.title}
			size="small"
			trap={card.trap} />
		<div class="rg-tapestry-layout--portrait">
			<img
				src={artUrl(`tapestry/${card.art}`)}
				alt="" />
			<div class="rg-tapestry-card--portrait-info">
				{#if timing}
					<span
						class="rg-tapestry-layout--timing rg-tapestry-layout--timing-{timing}"
						>{card.timing}</span>
				{/if}
			</div>
		</div>
		<div
			class="rg-tapestry-layout--copy"
			class:rg-tapestry-card--revised={!previousLayout}>
			{#if plot}<div class="rg-tapestry-card--printed-plots">
					<PlotCardGrid
						card={plot}
						plotSize={32} />
				</div>{/if}
			{#if !previousLayout}<CardRuleRows
					{ally}
					{storedSpace}
					rows={incomeRow
						? [...rows, incomeRow]
						: rows} />{:else}<CardText
					text={card.copy} />{/if}{#if card.note && !incomeRow}<span
					class="rg-tapestry-layout--note"
					><CardText text={card.note} /></span
				>{/if}
			<!-- F&F's charms (#39), awaiting review: each side in words, under a teal tag on that edge. -->
			<div
				class:rg-tapestry-card--charms={!previousLayout &&
					!!card.charms?.left &&
					!!card.charms?.right}>
				{#if card.charms?.left}<span
						class="rg-tapestry-layout--charm rg-tapestry-layout--charm-left"
						><b>Left charm</b>
						<CardText text={card.charms.left} /></span
					>{/if}
				{#if card.charms?.right}<span
						class="rg-tapestry-layout--charm rg-tapestry-layout--charm-right"
						><b>Right charm</b>
						<CardText text={card.charms.right} /></span
					>{/if}
			</div>
		</div>
		{#if card.charms?.left}
			<span
				class="rg-tapestry-layout--charm-tag rg-tapestry-layout--charm-tag-left"
				aria-hidden="true"></span>
		{/if}
		{#if card.charms?.right}
			<span
				class="rg-tapestry-layout--charm-tag rg-tapestry-layout--charm-tag-right"
				aria-hidden="true"></span>
		{/if}
		<footer class="rg-tapestry-layout--footer">
			<CardEdition code={card.edition ?? 'base'} />
		</footer>
	</div>
</div>

<style>
	.rg-tapestry-card--printed-plots {
		display: flex;
		justify-content: center;
		padding: var(--space-3) 0 var(--space-6);
	}
	.rg-tapestry-card--portrait-info {
		display: contents;
	}
	.rg-tapestry-card--revised {
		padding-top: var(--space-4);
		padding-inline: 0;
	}
	.rg-tapestry-card--charms {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-3);
	}
	.rg-tapestry-card--charms :global(.rg-tapestry-layout--charm-right) {
		text-align: right;
	}
</style>
