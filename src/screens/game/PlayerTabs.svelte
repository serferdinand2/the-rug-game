<!-- The player area's tabs (#27 design §2): Capital, Hand, Income, Eras, Civ, Tech and Terrain, for the viewer's own seat, or read-only for another player's (#145). -->
<script module>
	/** @typedef {import('../../lib/area/placement-targets.js').FreshCapital} FreshCapital */
	/** @typedef {import('../../lib/area/placement-targets.js').PlacementPrompt} PlacementPrompt */

	/**
	 * Properties of the PlayerTabs screen part itself.
	 * @typedef {Object} PlayerTabsOwnProps
	 * @property {any} game - The game as view() gives it to the viewer
	 * @property {number} seat - The seat whose tabs show: the viewer's own, or another player's (#145)
	 * @property {number | null} [viewer] - The viewer's seat, null for the public view; left out, `seat` is the viewer's own. Another seat's tabs are read-only, bordered in its colour and draw nothing private
	 * @property {Function} [onPlayerTabsBack] - Callback fired when Back to your area is pressed over another player's tabs
	 * @property {string} code - The table code, which seeds the capital's terrain tiles
	 * @property {string} [tab='capital'] - The tab on show; bindable
	 * @property {Function} [onPlayerTabsInspect] - Callback fired with { kind: 'tech' | 'tapestry', id } for CardPreview when a card is hovered or focused, and with null on leave, so the shared area shows it in full
	 * @property {PlacementPrompt | null} [placement=null] - A building or landmark to place: the Capital tab lights a building's plots, or offers the landmark in the tray, and snaps it only to the options' places
	 * @property {FreshCapital} [fresh] - What the viewer just built (#29): the plots glow and the landmarks shine on the Capital tab
	 * @property {Function} [onPlayerTabsPlace] - Callback fired with { index, confirm }: index is the option a building or landmark landed on, or null when the landmark went back to the tray; confirm is true when the landmark's own confirm control was pressed
	 * @property {{ tiles: number[], selected: number | number[] | null, disabled?: number[] } | null} [tilePick=null] - While the viewer explores (#74) or pays tiles (#75): the territory tiles on offer and the one or ones picked, so In hand tiles can be picked here too; `disabled` can't be pressed now
	 * @property {Function} [onPlayerTabsPick] - Callback fired with { tile } when an offered territory tile is pressed
	 * @property {{ targets: string[], scores: Record<string, number>, selected: string | null, preview: import('../../lib/hexmap.js').MapPreview | null } | null} [islandPick=null] - While an explore offers the Islanders' mat hexes (#165): the hexes lit, their scores, the one chosen and the tile previewed, drawn on their card
	 * @property {Function} [onPlayerTabsIsland] - Callback fired with { hex } when a mat hex on the Islanders' card is pressed
	 * @property {{ civ: string, view: import('../../lib/civ-card.js').CivCardView, selected: string | null } | null} [civPick=null] - While the viewer's own civilization decision is made on its card (#78): the card's spots on offer and the one picked
	 * @property {Function} [onPlayerTabsSpot] - Callback fired with the spot id when a spot on offer is pressed on the Civ tab's card
	 * @property {import('../../lib/engine/data/ids.js').BuildingId | null} [inspirePreview=null] - While the viewer's own inspire is open (#35): the row picked, its improved spaces framed with a dashed line on the Income tab
	 */

	/**
	 * Properties for PlayerTabs, including any attributes for its root element.
	 * @typedef {PlayerTabsOwnProps & import('svelte/elements').HTMLAttributes<HTMLDivElement>} PlayerTabsProps
	 *
	 * @example
	 * <PlayerTabs
	 *   {game}
	 *   {seat}
	 *   code={room.code}
	 *   bind:tab
	 *   placement={{ piece: { landmark: 'lighthouse' }, options: prompt.options, picked }}
	 *   onPlayerTabsInspect={show}
	 *   onPlayerTabsPlace={(event) => (event.value.confirm ? send(event.value.index) : (picked = event.value.index))}
	 * />
	 */
</script>

<script>
	import Tabs from '../../lib/components/ui/Tabs.svelte';
	import CardFan from '../../lib/components/player/CardFan.svelte';
	import CivilizationCard from '../../lib/components/player/CivilizationCard.svelte';
	import HeldLandmarkCard from '../../lib/components/player/HeldLandmarkCard.svelte';
	import IncomeMat from '../../lib/components/player/IncomeMat.svelte';
	import InspirationTiles from '../../lib/components/player/InspirationTiles.svelte';
	import MasterpieceChip from '../../lib/components/player/MasterpieceChip.svelte';
	import ScaledCard from '../../lib/components/player/ScaledCard.svelte';
	import TapestryCard from '../../lib/components/player/TapestryCard.svelte';
	import TapestryCardBack from '../../lib/components/player/TapestryCardBack.svelte';
	import CapitalTab from './CapitalTab.svelte';
	import ErasTab from './ErasTab.svelte';
	import TechTab from './TechTab.svelte';
	import TerrainTab from './TerrainTab.svelte';
	import { ComponentEvent } from '../../lib/component-event.js';
	import { tabsWithCounts } from '../../lib/area/tabs.js';
	import { capitalView } from '../../lib/area/capital.js';
	import { defaultEra, eraSlots, incomeRows } from '../../lib/area/income.js';
	import { selfSummary } from '../../lib/overview.js';
	import { terrainView } from '../../lib/area/terrain.js';
	import { heldLandmarkCard } from '../../lib/area/landmark-card.js';
	import {
		heldMasterpieces,
		spareTiles,
	} from '../../lib/area/masterpieces.js';
	import { tapestryCardData } from '../../lib/cards/game-cards.js';
	import { CARD_SIZES } from '../../lib/cards/card-sizes.js';
	import { CARD_CIVS, civCardView } from '../../lib/civ-card.js';
	import { hasMat, matMapHexes } from '../../lib/island-mat.js';
	import InspectBar from '../../lib/components/player/InspectBar.svelte';
	import {
		areaWords,
		handCount,
		publicSeat,
	} from '../../lib/area/inspect.js';

	/** @type {PlayerTabsProps} */
	let {
		game,
		seat,
		viewer,
		code,
		tab = $bindable('capital'),
		onPlayerTabsInspect,
		placement: placementProp = null,
		fresh: freshProp = { plots: [], landmarks: [] },
		onPlayerTabsPlace,
		tilePick: tilePickProp = null,
		onPlayerTabsPick,
		civPick: civPickProp = null,
		islandPick: islandPickProp = null,
		onPlayerTabsSpot,
		inspirePreview: inspirePreviewProp = null,
		onPlayerTabsIsland,
		onPlayerTabsBack,
		...attr
	} = $props();

	/** The Hand tab's cards, big enough to read their text, as the Eras tab's era card is (#158). */
	const HAND_SCALE = 0.6;

	/** The viewer's seat: `seat` itself unless another is given. */
	let viewerSeat = $derived(viewer === undefined ? seat : viewer);
	let own = $derived(viewerSeat === seat);
	let words = $derived(areaWords(game, seat, viewerSeat));
	/** The seat as a table seat, which sets the border's colour. */
	let colorSeat = $derived(
		/** @type {import('../../lib/ui.js').Seat} */ (seat)
	);
	// Another player's tabs are read-only (#145): no placement, tile pick or card spot, and none of the viewer's fresh highlights.
	let placement = $derived(own ? placementProp : null);
	let fresh = $derived(own ? freshProp : { plots: [], landmarks: [] });
	let tilePick = $derived(own ? tilePickProp : null);
	let civPick = $derived(own ? civPickProp : null);
	let inspirePreview = $derived(own ? inspirePreviewProp : null);
	let islandPick = $derived(own ? islandPickProp : null);

	/**
	 * Reports a spot pressed on the Civ tab's card (#78).
	 * @param {ComponentEvent} event - From CivilizationCard: the spot id
	 */
	const spotHandler = (event) => {
		if (own && typeof onPlayerTabsSpot === 'function') {
			onPlayerTabsSpot(event);
		}
	};

	/**
	 * Reports a mat hex pressed on the Islanders' card (#165).
	 * @param {ComponentEvent} event - From CivilizationCard: { hex }
	 */
	const islandHandler = (event) => {
		if (own && typeof onPlayerTabsIsland === 'function') {
			onPlayerTabsIsland(event);
		}
	};

	// Only what the viewer may see: another seat's hand and picks never reach the tabs (#145).
	let player = $derived(publicSeat(game.seats[seat - 1], viewerSeat));
	let hand = $derived(
		/** @type {string[]} */ (own ? (player.hand ?? []) : [])
	);
	let opponentHand = $derived(
		Array.from({ length: own ? 0 : handCount(player) }, (_, index) => index)
	);
	let capital = $derived(capitalView(player, code));
	let income = $derived(incomeRows(player));
	/** The landmark card, under the civilizations on the Civ tab (#32, option A); A&A's goals read the game (#35). */
	let landmarkCard = $derived(heldLandmarkCard(player, own, game));
	/** A&A's masterpieces, public, on the Civ tab (owner, #35 part 4); the tiles still to place, on the Income tab. */
	let masterpieces = $derived(heldMasterpieces(player));
	let tiles = $derived(spareTiles(player));
	let arts = $derived(Array.isArray(player.masterpieces));
	let ally = $derived(
		player.era?.ability === 'alliance' && player.era.opponent
			? game.seats.find(
					(/** @type {any} */ other) =>
						other.seat === player.era.opponent
				)
			: null
	);
	let eras = $derived(eraSlots(player));
	/** @type {number | null} */
	let eraShown = $state(null);
	let activeEra = $derived(defaultEra(eras));
	// A new era card, or another seat, goes back to the default (#27 review).
	$effect(() => {
		activeEra;
		seat;
		eraShown = null;
	});
	let terrain = $derived(terrainView(player));
	let era = $derived(selfSummary(game, seat)?.era ?? 1);

	let tabs = $derived(
		tabsWithCounts({
			hand: handCount(player),
			territories: terrain.territories.length,
		})
	);

	/**
	 * Tells the shared area which card to show in full, by its kind and id for CardPreview (#96), or none.
	 * @param {'tech' | 'tapestry' | 'masterpiece'} kind
	 * @param {string | null} id
	 * @param {ComponentEvent} event - The fan's or the tech rows' event
	 */
	function inspect(kind, id, event) {
		if (typeof onPlayerTabsInspect !== 'function') {
			return;
		}
		onPlayerTabsInspect(
			new ComponentEvent(
				id === null ? null : { kind, id },
				event.target,
				event.originalEvent
			)
		);
	}
</script>

<div
	{...attr}
	class="rg-player-tabs {attr.class ? attr.class : ''}"
	class:rg-player-tabs--inspecting={!own}>
	{#if !own}
		<InspectBar
			text={words.viewing}
			seat={colorSeat}
			back={viewerSeat !== null}
			onInspectBarBack={(/** @type {ComponentEvent} */ event) =>
				onPlayerTabsBack?.(event)} />
	{/if}
	<Tabs
		class="rg-player-tabs--tabs"
		panelClass="rg-player-tabs--body"
		{tabs}
		bind:value={tab}
		label={words.tabs}>
		{#if tab === 'capital'}
			<CapitalTab
				{capital}
				capitalSoon={words.capitalSoon}
				{placement}
				{fresh}
				onCapitalTabPlace={own ? onPlayerTabsPlace : undefined}
				onCapitalTabInspect={(/** @type {ComponentEvent} */ event) =>
					inspect(
						event.value?.kind,
						event.value?.id ?? null,
						event
					)} />
		{:else if tab === 'hand'}
			<h2 class="rg-player-tabs--title">{words.handHeading}</h2>
			{#if own && hand.length}
				<CardFan
					items={hand}
					wrap
					cardWidth={HAND_SCALE * CARD_SIZES.tapestry.width}
					label="Tapestry cards in hand"
					onCardFanInspect={(/** @type {ComponentEvent} */ event) =>
						inspect('tapestry', event.value.item, event)}>
					{#snippet card(/** @type {string} */ id)}
						<ScaledCard
							scale={HAND_SCALE}
							{...CARD_SIZES.tapestry}>
							<TapestryCard data={tapestryCardData(id)} />
						</ScaledCard>
					{/snippet}
				</CardFan>
			{:else if !own && opponentHand.length}
				{@const handLabels = opponentHand.map(
					(_, index) => `${words.handHeading}, card ${index + 1}`
				)}
				<CardFan
					items={opponentHand}
					labels={handLabels}
					interactive={false}
					wrap
					cardWidth={HAND_SCALE * CARD_SIZES.tapestry.width}
					label={words.handHeading}>
					{#snippet card()}
						<ScaledCard
							scale={HAND_SCALE}
							{...CARD_SIZES.tapestry}>
							<TapestryCardBack
								frame={false}
								aria-hidden="true" />
						</ScaledCard>
					{/snippet}
				</CardFan>
			{:else}
				<p class="rg-player-tabs--note">
					{words.hand(handCount(player))}
				</p>
			{/if}
		{:else if tab === 'income'}
			<IncomeMat
				rows={income}
				{era}
				preview={inspirePreview} />
			{#if tiles.length > 0}
				<InspirationTiles
					class="rg-player-tabs--extra"
					{tiles} />
			{/if}
		{:else if tab === 'eras'}
			<ErasTab
				title={words.eras}
				slots={eras}
				{ally}
				bind:selected={eraShown} />
		{:else if tab === 'civ'}
			{#if player.civs.length === 0}
				<p class="rg-player-tabs--note">{words.civSoon}</p>
			{/if}
			{#each player.civs as civ (civ)}
				<div class="rg-player-tabs--civ">
					<!-- The six civilizations with spots of their own show where their pieces are, and take their choices (#78). -->
					<CivilizationCard
						id={civ}
						version={game.version}
						seat={player.seat}
						live={CARD_CIVS.includes(civ)
							? civPick && civPick.civ === civ
								? civPick.view
								: civCardView(game, seat, civ)
							: null}
						selected={civPick && civPick.civ === civ
							? civPick.selected
							: null}
						island={civ === 'islanders' && hasMat(game, seat)
							? { hexes: matMapHexes(game, seat), ...islandPick }
							: null}
						onCivilizationCardPick={spotHandler}
						onCivilizationCardIsland={islandHandler} />
				</div>
			{/each}
			{#if landmarkCard}
				<HeldLandmarkCard
					class="rg-player-tabs--landmark"
					held={landmarkCard} />
			{/if}
			{#if arts}
				<!-- A&A's masterpieces, public, under the landmark card (owner, #35 part 4). -->
				<section class="rg-player-tabs--extra">
					<h3 class="rg-player-tabs--extra-title">
						Masterpieces <em
							>fire at the start of income turns 2–5</em>
					</h3>
					{#if masterpieces.length > 0}
						<div class="rg-player-tabs--masterpieces">
							{#each masterpieces as held, index (index)}
								<MasterpieceChip
									id={held.card}
									used={held.used}
									onMasterpieceChipInspect={(
										/** @type {ComponentEvent} */ event
									) =>
										inspect(
											'masterpiece',
											event.value,
											event
										)} />
							{/each}
						</div>
					{:else}
						<p class="rg-player-tabs--note">None yet.</p>
					{/if}
				</section>
			{/if}
		{:else if tab === 'tech'}
			<TechTab
				title={words.tech}
				tech={player.tech}
				held={player.techLandmarks}
				flipped={player.flippedTech}
				deck={game.supply.tech.deck}
				faceUp={game.supply.tech.faceUp}
				onTechTabInspect={(/** @type {ComponentEvent} */ event) =>
					inspect('tech', event.value, event)} />
		{:else if tab === 'terrain'}
			<TerrainTab
				{terrain}
				{tilePick}
				onTerrainTabPick={own ? onPlayerTabsPick : undefined} />
		{/if}
	</Tabs>
</div>

<style>
	/* A named container, so the tab row can tighten when the player area is narrow. */
	.rg-player-tabs {
		container: rg-player-tabs / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto minmax(0, 1fr);
		min-height: 0;
	}

	/* Another player's tabs (issue 145): their line on top, and a border in their colour, drawn inside so nothing moves. */
	.rg-player-tabs--inspecting {
		grid-template-rows: auto auto minmax(0, 1fr);
	}

	/* Keep a selected edge tab inside the colored frame, even when the row scrolls to its start. */
	.rg-player-tabs--inspecting :global(.rg-player-tabs--tabs) {
		padding-inline-start: var(--border-thick);
	}

	/* Under 420px (windows under 1680px wide) the tabs tighten, so all seven still show at 1366×768 (#64), with the
	   Hand and Terrain counts (issue 169); narrower still, the row scrolls. Tabs' root, reached through its class prop. */
	@container rg-player-tabs (max-width: 419px) {
		.rg-player-tabs :global(.rg-player-tabs--tabs) {
			--rg-tabs-padding: var(--space-1);
			--rg-tabs-gap: var(--space-1);
		}
	}

	/* Tabs' panel, reached through its panelClass prop. */
	.rg-player-tabs :global(.rg-player-tabs--body) {
		min-height: 0;
		overflow: auto;
		padding: var(--space-9) 22px;
	}

	.rg-player-tabs :global(.rg-player-tabs--title) {
		margin: 0 0 var(--space-6);
		color: var(--text);
		font: var(--weight-bold) var(--font-size-xl) / var(--leading-tight)
			var(--font-body);
	}

	.rg-player-tabs :global(.rg-player-tabs--note) {
		margin: var(--space-6) 0;
		color: var(--muted);
	}

	/* A civilization card at full size, unscaled: its box is as wide as the card and positioned, as before #92. */
	.rg-player-tabs--civ {
		position: relative;
		flex: none;
		width: fit-content;
	}

	/* A&A's masterpieces and inspiration tiles, under the landmark card and the income mat (#35). */
	.rg-player-tabs :global(.rg-player-tabs--extra) {
		display: grid;
		gap: var(--space-4);
		margin-top: var(--space-10);
	}

	.rg-player-tabs--extra-title {
		margin: 0;
		color: var(--text);
		font: var(--weight-bold) var(--font-size-md) / var(--leading-tight)
			var(--font-body);
	}

	.rg-player-tabs--extra-title em {
		color: var(--muted);
		font-style: normal;
		font-weight: var(--weight-regular);
	}

	.rg-player-tabs--masterpieces {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
	}

	/* The landmark card stands apart from the civilization cards above it (#32). */
	.rg-player-tabs :global(.rg-player-tabs--landmark) {
		margin-top: var(--space-10);
	}
</style>
