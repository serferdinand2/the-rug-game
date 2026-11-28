<!-- Timing, restrictions, exchanges and scoring share the same rows on both card families. -->
<script module>
	/** @typedef {Object} CardRuleRowsOwnProps
 * @property {import('../../cards/rule-layouts.js').RuleRow[]} rows
 * @property {number} [storedSpace]
 * @property {any | null} [ally]
 */
	/** @typedef {CardRuleRowsOwnProps & import('svelte/elements').HTMLAttributes<HTMLElement>} CardRuleRowsProps */
	/** @example <CardRuleRows /> */
</script>

<script>
	import { spaceTileArt, spaceTileWords } from '../../area/terrain.js';
	import TerrainResourceKey from './TerrainResourceKey.svelte';
	import CardText from './CardText.svelte';
	import ResourceIcon from '../ui/ResourceIcon.svelte';
	import { artUrl, RESOURCE_ORDER, playerPieceUrl } from '../../ui.js';
	import ArtsSymbol from '../board/ArtsSymbol.svelte';
	import CardSlot from './CardSlot.svelte';
	/** @type {CardRuleRowsProps} */
	let { rows, storedSpace, ally = null , ...attr } = $props();
</script>

<div {...attr} class="rg-card-rule-rows rg-card-rule-rows--rules {attr.class ?? ''}">
	{#each rows as row}
		<div
			class="rg-card-rule-rows--row"
			class:rg-card-rule-rows--exchange={row.treatment === 'exchange'}
			class:rg-card-rule-rows--outcome={row.treatment === 'outcome'}
			class:rg-card-rule-rows--trigger={row.treatment === 'trigger'}
			class:rg-card-rule-rows--optional={row.treatment === 'optional'}>
			{#if row.treatment === 'space-slot'}
				<CardSlot
					size={39}
					label={storedSpace === undefined
						? 'Space tile reminder'
						: 'Stored space tile'}>
					{#if storedSpace !== undefined}
						<img
							class="rg-card-rule-rows--stored-space"
							src={artUrl(spaceTileArt(storedSpace))}
							alt={spaceTileWords(storedSpace)} />
					{/if}
				</CardSlot>
			{:else if row.treatment === 'slot'}
				<CardSlot
					size={39}
					label="Income mat reminder" />
			{:else if row.symbols.length}
				<div class="rg-card-rule-rows--symbol-stack">
					{#each row.secondSymbols ? [row.symbols, row.secondSymbols] : [row.symbols] as group}
						<span
							class="rg-card-rule-rows--symbols"
							class:rg-card-rule-rows--compact={group.length >= 3}
							aria-hidden="true">
							{#each group as symbol}
								{#if symbol === 'resource-quad'}<span
										class="rg-card-rule-rows--resource-quad"
										>{#each RESOURCE_ORDER as resource}<ResourceIcon
												symbol={resource}
												size="small"
												decorative />{/each}</span>
								{:else if symbol === 'no-conquest'}<span
										class="rg-card-rule-rows--no-conquest"
										><img
											src={ally
												? playerPieceUrl(
														'outpost',
														ally.seat
													)
												: artUrl('piece/outpost')}
											alt="" /></span>
								{:else if symbol === 'crossing-lines'}<span
										class="rg-card-rule-rows--lines"
										>{#each Array(25) as _, i}<i
												class:rg-card-rule-rows--line={i % 5 === 2 ||
													Math.floor(i / 5) === 2}
												class:rg-card-rule-rows--origin={i === 12}></i
											>{/each}</span
									>{:else if symbol === 'any-building'}<ArtsSymbol
										kind="building"
										size={20}
										decorative />{:else if symbol.includes('/') && symbol !== '/'}<img
										src={artUrl(symbol)}
										alt="" />{:else}<b
										class:rg-card-rule-rows--arrow={symbol === '↷' ||
											symbol === '↶'}>{symbol}</b
									>{/if}
							{/each}
						</span>
					{/each}
				</div>
			{/if}
			<div>
				{#if row.title}<strong><CardText text={row.title} /></strong
					>{/if}
				<p>
					{#if row.actionArt}<img
							class="rg-card-rule-rows--action"
							src={artUrl(row.actionArt)}
							alt="" />{/if}<CardText text={row.text} />
				</p>
				{#if ally && row.symbols.includes('no-conquest')}<b
						>{ally.name}</b
					>{/if}
				{#if row.terrainRewards}<TerrainResourceKey />{/if}
			</div>
		</div>
	{/each}
</div>

<style>
	.rg-card-rule-rows--stored-space {
		width: 100%;
		height: 100%;
		object-fit: contain;
		image-rendering: pixelated;
	}
	.rg-card-rule-rows--row:first-child:not(.rg-card-rule-rows--trigger, .rg-card-rule-rows--optional, .rg-card-rule-rows--exchange) {
		padding-top: var(--first-rule-padding, var(--space-3));
	}
	.rg-card-rule-rows--rules {
		display: grid;
		gap: var(--space-4);
		color: var(--card-text);
		font-family: var(--font-body);
	}
	.rg-card-rule-rows--row {
		display: flex;
		align-items: center;
		gap: var(--space-5);
		padding: var(--space-3) 0;
	}
	.rg-card-rule-rows--row.rg-card-rule-rows--outcome {
		justify-content: space-between;
	}
	.rg-card-rule-rows--row.rg-card-rule-rows--outcome .rg-card-rule-rows--symbol-stack {
		order: 1;
	}
	.rg-card-rule-rows--row + .rg-card-rule-rows--row {
		border-top: 1px solid var(--card-line-soft);
	}
	.rg-card-rule-rows--row.rg-card-rule-rows--trigger,
	.rg-card-rule-rows--row.rg-card-rule-rows--optional {
		padding: var(--space-4);
		background: var(--card-raised);
		border: 1px solid var(--card-line-soft);
	}
	.rg-card-rule-rows--row.rg-card-rule-rows--optional {
		background: var(--card-condition);
		border-inline: 0;
	}
	.rg-card-rule-rows--symbol-stack,
	.rg-card-rule-rows--resource-quad {
		display: grid;
		gap: var(--space-2);
	}
	.rg-card-rule-rows--symbol-stack {
		flex: none;
	}
	.rg-card-rule-rows--resource-quad {
		grid-template-columns: repeat(2, auto);
	}
	.rg-card-rule-rows--row.rg-card-rule-rows--exchange {
		background: var(--card-condition);
		padding: var(--space-4);
	}
	.rg-card-rule-rows--no-conquest {
		position: relative;
		display: grid;
		place-items: center;
	}
	.rg-card-rule-rows--symbols .rg-card-rule-rows--no-conquest img {
		width: 38px;
		height: 38px;
	}
	.rg-card-rule-rows--no-conquest::after {
		content: '';
		position: absolute;
		width: 100%;
		height: 3px;
		background: var(--military);
		transform: rotate(-45deg);
		box-shadow: 0 0 1px var(--card-ink);
	}
	.rg-card-rule-rows--symbols {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 2px;
		flex: none;
		width: 62px;
		aspect-ratio: 1;
		background: var(--card-filled-slot);
		border: 1px solid var(--card-line-strong);
		color: var(--card-accent);
		--gold: var(--card-title);
		white-space: nowrap;
	}
	.rg-card-rule-rows--lines {
		display: grid;
		grid-template-columns: repeat(5, 7px);
		grid-template-rows: repeat(5, 7px);
		gap: 1px;
	}
	.rg-card-rule-rows--lines i {
		background: var(--card-control);
	}
	.rg-card-rule-rows--lines i.rg-card-rule-rows--line {
		background: var(--card-line-strong);
	}
	.rg-card-rule-rows--lines i.rg-card-rule-rows--origin {
		background: var(--card-title);
		outline: 1px solid var(--card-accent);
	}
	.rg-card-rule-rows--symbols .rg-card-rule-rows--arrow {
		font-size: var(--font-size-5xl);
		line-height: 1;
		color: var(--card-title);
		text-shadow: 0 1px 2px var(--card-line-strong);
	}
	.rg-card-rule-rows--symbols :global(.rg-arts-symbol),
	.rg-card-rule-rows--symbols img {
		filter: drop-shadow(0 1px 1px var(--card-line-strong));
	}
	.rg-card-rule-rows--symbols img {
		width: 22px;
		height: 22px;
		image-rendering: pixelated;
	}
	.rg-card-rule-rows--symbols.rg-card-rule-rows--compact {
		gap: 1px;
	}
	.rg-card-rule-rows--symbols.rg-card-rule-rows--compact img {
		width: 17px;
		height: 17px;
	}
	.rg-card-rule-rows--row strong {
		text-transform: uppercase;
		display: block;
		color: var(--card-accent);
		font-size: var(--font-size-sm);
	}
	.rg-card-rule-rows--action {
		width: 22px;
		height: 22px;
		vertical-align: middle;
		image-rendering: pixelated;
		margin-inline-end: var(--space-2);
	}
	.rg-card-rule-rows--row p {
		margin: var(--space-1) 0 0;
		font-size: var(--font-size-base);
		line-height: 1.3;
	}
</style>
