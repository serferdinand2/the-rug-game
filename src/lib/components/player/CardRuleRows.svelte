<!-- Timing, restrictions, exchanges and scoring share the same rows on both card families. -->
<script>
	import { spaceTileArt, spaceTileWords } from '../../area/terrain.js';
	import TerrainResourceKey from './TerrainResourceKey.svelte';
	import CardText from './CardText.svelte';
	import ResourceIcon from '../ui/ResourceIcon.svelte';
	import { artUrl, RESOURCE_ORDER, playerPieceUrl } from '../../ui.js';
	import ArtsSymbol from '../board/ArtsSymbol.svelte';
	import CardSlot from './CardSlot.svelte';
	/** @type {{rows: import('../../cards/rule-layouts.js').RuleRow[], storedSpace?: number, ally?: {seat: import('../../ui.js').Seat,name:string}|null}} */
	let { rows, storedSpace, ally = null } = $props();
</script>

<div class="rules">
	{#each rows as row}
		<div
			class="row"
			class:exchange={row.treatment === 'exchange'}
			class:outcome={row.treatment === 'outcome'}
			class:trigger={row.treatment === 'trigger'}
			class:optional={row.treatment === 'optional'}>
			{#if row.treatment === 'space-slot'}
				<CardSlot
					size={39}
					label={storedSpace === undefined
						? 'Space tile reminder'
						: 'Stored space tile'}>
					{#if storedSpace !== undefined}
						<img
							class="stored-space"
							src={artUrl(spaceTileArt(storedSpace))}
							alt={spaceTileWords(storedSpace)} />
					{/if}
				</CardSlot>
			{:else if row.treatment === 'slot'}
				<CardSlot
					size={39}
					label="Income mat reminder" />
			{:else if row.symbols.length}
				<div class="symbol-stack">
					{#each row.secondSymbols ? [row.symbols, row.secondSymbols] : [row.symbols] as group}
						<span
							class="symbols"
							class:compact={group.length >= 3}
							aria-hidden="true">
							{#each group as symbol}
								{#if symbol === 'resource-quad'}<span
										class="resource-quad"
										>{#each RESOURCE_ORDER as resource}<ResourceIcon
												symbol={resource}
												size="small"
												decorative />{/each}</span>
								{:else if symbol === 'no-conquest'}<span
										class="no-conquest"
										><img
											src={ally
												? playerPieceUrl(
														'outpost',
														ally.seat
													)
												: artUrl('piece/outpost')}
											alt="" /></span>
								{:else if symbol === 'crossing-lines'}<span
										class="lines"
										>{#each Array(25) as _, i}<i
												class:line={i % 5 === 2 ||
													Math.floor(i / 5) === 2}
												class:origin={i === 12}></i
											>{/each}</span
									>{:else if symbol === 'any-building'}<ArtsSymbol
										kind="building"
										size={20}
										decorative />{:else if symbol.includes('/') && symbol !== '/'}<img
										src={artUrl(symbol)}
										alt="" />{:else}<b
										class:arrow={symbol === '↷' ||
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
							class="action"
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
	.stored-space {
		width: 100%;
		height: 100%;
		object-fit: contain;
		image-rendering: pixelated;
	}
	.row:first-child:not(.trigger, .optional, .exchange) {
		padding-top: var(--first-rule-padding, var(--space-3));
	}
	.rules {
		display: grid;
		gap: var(--space-4);
		color: var(--card-text);
		font-family: var(--font-body);
	}
	.row {
		display: flex;
		align-items: center;
		gap: var(--space-5);
		padding: var(--space-3) 0;
	}
	.row.outcome {
		justify-content: space-between;
	}
	.row.outcome .symbol-stack {
		order: 1;
	}
	.row + .row {
		border-top: 1px solid var(--card-line-soft);
	}
	.row.trigger,
	.row.optional {
		padding: var(--space-4);
		background: var(--card-raised);
		border: 1px solid var(--card-line-soft);
	}
	.row.optional {
		background: var(--card-condition);
		border-inline: 0;
	}
	.symbol-stack,
	.resource-quad {
		display: grid;
		gap: var(--space-2);
	}
	.symbol-stack {
		flex: none;
	}
	.resource-quad {
		grid-template-columns: repeat(2, auto);
	}
	.row.exchange {
		background: var(--card-condition);
		padding: var(--space-4);
	}
	.no-conquest {
		position: relative;
		display: grid;
		place-items: center;
	}
	.symbols .no-conquest img {
		width: 38px;
		height: 38px;
	}
	.no-conquest::after {
		content: '';
		position: absolute;
		width: 100%;
		height: 3px;
		background: var(--military);
		transform: rotate(-45deg);
		box-shadow: 0 0 1px var(--card-ink);
	}
	.symbols {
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
	.lines {
		display: grid;
		grid-template-columns: repeat(5, 7px);
		grid-template-rows: repeat(5, 7px);
		gap: 1px;
	}
	.lines i {
		background: var(--card-control);
	}
	.lines i.line {
		background: var(--card-line-strong);
	}
	.lines i.origin {
		background: var(--card-title);
		outline: 1px solid var(--card-accent);
	}
	.symbols .arrow {
		font-size: var(--font-size-5xl);
		line-height: 1;
		color: var(--card-title);
		text-shadow: 0 1px 2px var(--card-line-strong);
	}
	.symbols :global(.rg-arts-symbol),
	.symbols img {
		filter: drop-shadow(0 1px 1px var(--card-line-strong));
	}
	.symbols img {
		width: 22px;
		height: 22px;
		image-rendering: pixelated;
	}
	.symbols.compact {
		gap: 1px;
	}
	.symbols.compact img {
		width: 17px;
		height: 17px;
	}
	.row strong {
		text-transform: uppercase;
		display: block;
		color: var(--card-accent);
		font-size: var(--font-size-sm);
	}
	.action {
		width: 22px;
		height: 22px;
		vertical-align: middle;
		image-rendering: pixelated;
		margin-inline-end: var(--space-2);
	}
	.row p {
		margin: var(--space-1) 0 0;
		font-size: var(--font-size-base);
		line-height: 1.3;
	}
</style>
