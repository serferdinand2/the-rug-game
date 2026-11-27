<!-- One catalog item in its available game card frame or a labelled art/text slot. -->
<script module>
	/** @typedef {{asset:import('./gallery-data.js').GalleryEntry}} CardEntryProps */
</script>

<script>
	import CardText from '../lib/components/player/CardText.svelte';
	import CivilizationCard from '../lib/components/player/CivilizationCard.svelte';
	import TechnologyCard from '../lib/components/player/TechnologyCard.svelte';
	import TapestryCard from '../lib/components/player/TapestryCard.svelte';
	import MasterpieceCard from '../lib/components/player/MasterpieceCard.svelte';
	import LandmarkCard from '../lib/components/player/LandmarkCard.svelte';
	import AutomaDecisionCard from '../lib/components/player/AutomaDecisionCard.svelte';
	import ScaledCard from '../lib/components/player/ScaledCard.svelte';
	import {
		SPACE_TILES,
		EXPANSION_SPACE_TILES,
	} from '../lib/engine/data/space-tiles.js';
	import { landmarkCardData } from '../lib/cards/game-cards.js';
	import { masterpieceCardData } from '../lib/cards/masterpiece-text.js';
	import { spaceTileWords } from '../lib/area/terrain.js';
	import { capitalize } from '../lib/words.js';

	import { describeEffects } from '../lib/describe.js';
	import { expansionName } from '../lib/game-names.js';
	import { FACE_WIDTH } from './gallery-data.js';

	/** @type {CardEntryProps} */
	let { asset } = $props();
	const slug = $derived(asset.id.slice(asset.group.length + 1));
	const art = $derived(`/art/${asset.id}.svg`);
	const edition = $derived(expansionName(asset.expansion));
	let available = $state(0);
	const width = $derived(FACE_WIDTH[asset.group]);
	const spaceTile = $derived(
		asset.group === 'space-tile'
			? [...SPACE_TILES, ...EXPANSION_SPACE_TILES].find(
					(tile) => (tile.art ?? String(tile.id)) === slug
				)
			: undefined
	);
	let missing = $state(false);
</script>

<figure
	class="rg-gallery-entry"
	data-group={asset.group}>
	{#if width}
		<span
			class="measure"
			aria-hidden="true"
			bind:clientWidth={available}></span>
		<ScaledCard
			{width}
			scale={available ? Math.min(1, available / width) : 1}>
			{#if asset.group === 'civ'}<CivilizationCard id={slug} />
			{:else if asset.group === 'tech'}<TechnologyCard id={slug} />
			{:else if asset.group === 'tapestry'}<TapestryCard id={slug} />
			{:else if asset.group === 'landmark-card'}<LandmarkCard
					{...landmarkCardData(slug)} />
			{:else if asset.group === 'masterpiece'}
				{@const card = masterpieceCardData(slug)}
				<MasterpieceCard
					title={card.title}
					artwork={card.artwork}
					>{#snippet effects()}<p>
							<CardText text={card.text} />
						</p>{/snippet}</MasterpieceCard>
			{:else if asset.group === 'automa-decision'}<AutomaDecisionCard
					id={Number(slug)} />
			{/if}
		</ScaledCard>
	{:else if missing}<div class="rg-gallery-entry__slot">
			<strong>{asset.name}</strong><span>Artwork not drawn yet</span>
		</div>
	{:else if asset.group === 'space-tile'}
		<article
			class="rg-gallery-entry__frame"
			aria-label={`${asset.name} card`}>
			<h3>{asset.name}</h3>
			<div class="rg-gallery-entry__body">
				<img
					src={art}
					alt={`${asset.name} artwork`}
					loading="lazy"
					onerror={() => (missing = true)} />
				<p>
					{spaceTile?.ongoing
						? `${capitalize(spaceTileWords(spaceTile.id))}.`
						: spaceTile
							? describeEffects(spaceTile.benefit)
							: 'Rules text pending'}
				</p>
			</div>
			<div class="rg-gallery-entry__foot"><span>{edition}</span></div>
		</article>
	{:else}
		<div class="rg-gallery-entry__asset">
			<img
				src={art}
				alt={`${asset.name} artwork`}
				loading="lazy"
				onerror={() => (missing = true)} />
		</div>
	{/if}
	<figcaption>
		<strong>{asset.name}</strong><span>{edition} · {asset.id}</span>
		{#if asset.group === 'civ' || asset.group === 'tapestry'}<a
				href={'/cards.html?workbench#' + slug}>Compare layouts</a
			>{/if}
	</figcaption>
</figure>

<style>
	/* Expanded gallery faces can grow to show long tech effects in full. */
	.rg-gallery-entry :global(.rg-tech-layout) {
		grid-template-rows: 40px minmax(174px, auto) 50px 30px;
	}
	.rg-gallery-entry :global(.rg-tech-layout--effects) {
		grid-template-rows: repeat(2, minmax(72px, auto));
	}
	.rg-gallery-entry :global(.rg-tech-layout--effect) {
		height: auto;
		align-self: stretch;
	}
	.rg-gallery-entry :global(.rg-card-placement-rows--card img) {
		max-width: 100%;
		object-fit: contain;
	}

	.measure {
		grid-area: 1 / 1;
		width: 100%;
		height: 0;
		overflow: hidden;
	}
	.measure + :global(.rg-scaled-card) {
		grid-area: 1 / 1;
	}
	.rg-gallery-entry {
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
		margin: 0;
		display: grid;
		justify-items: start;
		align-content: start;
		gap: 10px;
	}
	.rg-gallery-entry__slot {
		width: min(100%, 319px);
		min-height: 180px;
		display: grid;
		place-content: center;
		gap: 8px;
		padding: 20px;
		text-align: center;
		color: var(--muted);
		background: var(--control);
		border: 1px solid var(--line-strong);
	}
	.rg-gallery-entry__slot strong {
		color: var(--text);
		font: 700 19px/1.2 var(--font-title);
	}
	.rg-gallery-entry__frame {
		width: 319px;
		max-width: 100%;
		margin: 0;
		color: var(--card-text);
		background: var(--card-paper) url('../styles/card-paper-noise.svg')
			repeat;
		border: 2px solid var(--card-line-strong);
		box-shadow: 0 10px 26px var(--card-shadow-strong);
	}
	.rg-gallery-entry__frame h3 {
		margin: 0;
		min-height: 49px;
		display: flex;
		align-items: center;
		padding: 8px 12px;
		color: var(--card-title);
		font: 700 21px/1 var(--font-title);
		background-image:
			url('../styles/card-paper-noise.svg'),
			linear-gradient(
				90deg,
				var(--card-band-start),
				var(--card-band-middle) 57%,
				var(--card-band-end)
			);
		border-bottom: 1px solid var(--card-line-strong);
	}
	.rg-gallery-entry__body {
		display: grid;
		gap: 12px;
		padding: 12px;
	}
	.rg-gallery-entry__body img {
		display: block;
		width: 160px;
		height: 160px;
		image-rendering: pixelated;
		box-shadow:
			0 0 0 1px var(--card-line),
			0 0 0 3px var(--card-art-frame);
	}
	.rg-gallery-entry__body p {
		margin: 0;
		padding: 10px 8px;
		background: var(--card-raised);
		border: 1px solid var(--card-line-soft);
		font: 400 15px/1.4 var(--font-body);
	}
	.rg-gallery-entry__foot {
		min-height: 38px;
		display: flex;
		align-items: center;
		padding: 7px 12px;
		border-top: 1px solid var(--card-line);
	}
	.rg-gallery-entry__foot span {
		padding: 2px 6px;
		border: 1px solid var(--card-expansion);
		font: 700 10px/1 var(--font-body);
	}
	.rg-gallery-entry__asset {
		width: min(100%, 220px);
		min-height: 180px;
		display: grid;
		place-items: center;
		padding: 16px;
		background: var(--control);
	}
	.rg-gallery-entry__asset img {
		display: block;
		max-width: 100%;
		max-height: 180px;
		image-rendering: pixelated;
	}
	figcaption {
		display: grid;
		gap: 2px;
		max-width: 425px;
		color: var(--muted);
		font-size: 12px;
	}
	figcaption strong {
		color: var(--text);
		font-size: 14px;
	}
</style>
