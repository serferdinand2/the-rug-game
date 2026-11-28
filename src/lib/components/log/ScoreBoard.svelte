<!-- ScoreBoard: the players by VP during play, each with where the VP came from and the tiebreak values. -->
<script module>
	/**
	 * Properties of the ScoreBoard component itself.
	 * @typedef {Object} ScoreBoardOwnProps
	 * @property {import('../../results.js').ScoreRow[]} rows - Best first, from scoreboard(game)
	 * @property {boolean} [collapsible] - Show each player’s score breakdown on demand.
	 * @property {number | null} [you=null] - The viewer's seat, marked with their colour
	 */

	/**
	 * Properties for the ScoreBoard component, including any attributes for its root list.
	 * @typedef {ScoreBoardOwnProps & import('svelte/elements').HTMLAttributes<HTMLOListElement>} ScoreBoardProps
	 *
	 * @example
	 * <ScoreBoard rows={scoreboard(game)} you={seat} />
	 */
</script>

<script>
	import { playerColor } from '../../ui.js';
	import PlayerToken from '../player/PlayerToken.svelte';
	import VpSources from '../results/VpSources.svelte';

	/** @type {ScoreBoardProps} */
	let { rows, you = null, collapsible = false, ...attr } = $props();
	let open = $state(/** @type {number|null} */ (null));
	const uid = $props.id();
</script>

<ol
	aria-label="Scores"
	{...attr}
	class="rg-score-board {attr.class ? attr.class : ''}">
	{#each rows as row (row.seat)}
		<li
			class="rg-score-board--row"
			class:rg-score-board--you={row.seat === you}
			style:--rg-score-board-color={playerColor(row.seat)}>
			<div class="rg-score-board--head">
				<span class="rg-score-board--place">{row.place}</span>
				<PlayerToken
					seat={row.seat}
					size={24}
					decorative />
				<span class="rg-score-board--who">
					{#if collapsible}<button
							type="button"
							class="rg-score-board--disclose"
							aria-expanded={open === row.seat}
							aria-controls={uid + '-' + row.seat}
							onclick={() =>
								(open = open === row.seat ? null : row.seat)}
							>{row.name}
							<span aria-hidden="true"
								>{open === row.seat ? '▴' : '▾'}</span
							></button
						>{:else}<b>{row.name}</b>{/if}
					{#if row.civ}
						<span class="rg-score-board--civ">{row.civ}</span>
					{/if}
				</span>
				<strong class="rg-score-board--vp">{row.vp} VP</strong>
			</div>
			<div
				id={uid + '-' + row.seat}
				hidden={collapsible && open !== row.seat}>
				{#if row.sources.length}
					<div class="rg-score-board--sources">
						<VpSources sources={row.sources} />
					</div>
				{/if}
				<p class="rg-score-board--ties">
					{#each row.tiebreak as part, index (index)}{#if part.landmark}<span
								class="rg-score-board--landmark"
								>{part.text}</span
							>{:else}{part.text}{/if}{/each}
				</p>
			</div>
		</li>
	{/each}
</ol>

<style>
	.rg-score-board--disclose {
		align-self: flex-start;
		background: none;
		border: 0;
		padding: 0;
		color: inherit;
		font: inherit;
		font-weight: var(--weight-bold);
		text-align: left;
	}
	.rg-score-board--disclose span {
		color: var(--gold);
	}
	.rg-score-board {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.rg-score-board--row {
		padding: var(--space-5) var(--space-6);
		border: var(--border) solid var(--line);
		background: color-mix(in srgb, var(--raised) 82%, transparent);
	}

	.rg-score-board--you {
		box-shadow: inset 4px 0 var(--rg-score-board-color);
	}

	.rg-score-board--head {
		display: grid;
		grid-template-columns: 18px 24px minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--space-4);
	}

	.rg-score-board--place {
		color: var(--muted);
		font-weight: var(--weight-bold);
	}

	.rg-score-board--who {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.rg-score-board--civ,
	.rg-score-board--landmark {
		color: var(--gold);
		font: var(--weight-title) var(--font-size-xs) / var(--leading-tight)
			var(--font-title);
	}

	.rg-score-board--vp {
		font-size: var(--font-size-lg);
		white-space: nowrap;
	}

	/* Where the VP came from, set under the row's head in the log's small type. */
	.rg-score-board--sources {
		margin-top: var(--space-4);
		font-size: var(--font-size-xs);
	}

	.rg-score-board--ties {
		margin: var(--space-4) 0 0;
		color: var(--muted);
		font-size: var(--font-size-xs);
	}
</style>
