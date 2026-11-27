<!-- Compare both renderings of the same game card with identical data and scale. -->
<script>
	import CivilizationCard from '../lib/components/player/CivilizationCard.svelte';
	import TapestryCard from '../lib/components/player/TapestryCard.svelte';
	import ScaledCard from '../lib/components/player/ScaledCard.svelte';
	import Tooltip from '../lib/components/ui/Tooltip.svelte';
	import { CARD_SIZES } from '../lib/cards/card-sizes.js';
	import { galleryAssets } from './gallery-data.js';

	const cards = Object.fromEntries(
		['tapestry', 'civ'].flatMap((family) =>
			galleryAssets({ group: family }).map((asset) => [
				asset.id.slice(family.length + 1),
				{ family, name: asset.name },
			])
		)
	);

	function cardFromUrl() {
		const id = window.location.hash.slice(1);
		return Object.hasOwn(cards, id) ? id : 'age-of-sail';
	}
	let selected = $state(cardFromUrl());
	let query = $state('');
	const matches = $derived(
		Object.entries(cards).filter(([, card]) =>
			card.name.toLowerCase().includes(query.trim().toLowerCase())
		)
	);
	function syncCard() {
		selected = cardFromUrl();
		inPlay = false;
	}

	let inPlay = $state(false);
	const samplePlot = $derived(
		selected === 'star-chamber'
			? { building: 'farm', row: 1, col: 1 }
			: selected === 'monuments'
				? { building: 'farm', row: 2, col: 0 }
				: selected === 'commercial-center'
					? { building: 'farm', row: 0, col: 0 }
					: null
	);
	let columnWidth = $state(0);
	const civ = $derived(cards[selected].family === 'civ');
	const width = $derived(
		(civ ? CARD_SIZES.civilization : CARD_SIZES.tapestry).width
	);
</script>

<svelte:window onhashchange={syncCard} />
<svelte:head><title>Card layout workbench · The Rug Game</title></svelte:head>
<main>
	<header>
		<a href="/cards.html">← Card gallery</a>
		<h1>Card layout workbench</h1>
		<a href="/cards.html?workbench&guide">Card design guide →</a>
	</header>
	<nav aria-label="Compare a card">
		<label class="search"
			>Find a comparison<input
				type="search"
				bind:value={query}
				placeholder="Card name" /></label>
		{#if !matches.length}<p role="status">
				No matching cards. <button onclick={() => (query = '')}
					>Clear search</button>
			</p>{/if}
		{#each ['tapestry', 'civ'] as family}
			{#if matches.some(([, card]) => card.family === family)}<div
					class="family">
					<h2>{family === 'civ' ? 'Civilizations' : 'Tapestries'}</h2>
					<div class="choices">
						{#each matches.filter(([, card]) => card.family === family) as [id, card]}
							<a
								href={'#' + id}
								aria-current={selected === id
									? 'page'
									: undefined}>{card.name}</a>
						{/each}
					</div>
				</div>{/if}
		{/each}
		{#if samplePlot || ['illuminati', 'merfolk', 'alliance', 'generation-ships'].includes(selected)}
			<label
				><input
					type="checkbox"
					bind:checked={inPlay} />
				{selected === 'illuminati'
					? 'Show after the black die has been rolled'
					: selected === 'merfolk'
						? 'Show 3 submerged cards'
						: selected === 'generation-ships'
							? 'Show the stored space tile'
							: samplePlot
								? 'Show a placed Farm'
								: 'Show a chosen opponent'}</label>
		{/if}
	</nav>
	<div class="comparison">
		{#each [true, false] as previousLayout}
			<section
				aria-label={previousLayout
					? 'Previous layout'
					: 'Revised layout'}>
				<h2>{previousLayout ? 'Previous layout' : 'Revised layout'}</h2>
				{#if previousLayout}<div
						class="measure"
						aria-hidden="true"
						bind:clientWidth={columnWidth}>
					</div>{/if}
				<div class="face">
					<ScaledCard
						{width}
						scale={columnWidth
							? Math.min(1, columnWidth / width)
							: 1}>
						{#if civ}<CivilizationCard
								state={inPlay &&
								['illuminati', 'merfolk'].includes(selected)
									? 'play'
									: 'empty'}
								id={selected}
								{previousLayout} />{:else}<TapestryCard
								storedSpace={selected === 'generation-ships' &&
								inPlay
									? 5
									: undefined}
								held={inPlay && samplePlot ? [samplePlot] : []}
								ally={selected === 'alliance' && inPlay
									? { seat: 2, name: 'Player 2' }
									: null}
								id={selected}
								{previousLayout} />{/if}
					</ScaledCard>
				</div>
			</section>
		{/each}
	</div>
	<footer>
		<a href="/cards.html?workbench&guide"
			>Open the illustrated card design guide →</a>
	</footer>
</main>
<Tooltip />

<style>
	main {
		min-height: 100vh;
		background: var(--texture) var(--surface);
		padding: clamp(16px, 4vw, 48px);
		color: var(--text);
	}
	footer {
		padding-block: var(--space-8);
		text-align: center;
	}
	header,
	nav,
	.comparison {
		max-width: 1000px;
		margin-inline: auto;
	}
	h1 {
		font-family: var(--font-title);
		color: var(--gold);
		margin: var(--space-6) 0;
	}
	h2 {
		font-size: var(--font-size-base);
		margin: 0 0 var(--space-3);
	}
	nav {
		display: flex;
		gap: var(--space-8);
		flex-wrap: wrap;
		padding-block: var(--space-6);
		border-block: 1px solid var(--line);
	}
	.family {
		flex: 1 1 18rem;
		min-width: 0;
	}
	.choices {
		max-height: 9rem;
		overflow-y: auto;
		padding: var(--space-2);
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
	}
	.search {
		display: grid;
		gap: var(--space-2);
		width: 100%;
		font-weight: var(--weight-bold);
	}
	.search input {
		width: min(100%, 26rem);
		background: var(--control);
		color: var(--text);
		border: 1px solid var(--line-strong);
		padding: var(--space-4);
	}
	.choices a {
		color: var(--text);
		text-decoration: none;
	}
	.choices a:hover {
		border-color: var(--gold);
	}
	button,
	.choices a {
		background: var(--control);
		border: 1px solid var(--line-strong);
		padding: var(--space-3) var(--space-5);
	}
	.choices a[aria-current='page'] {
		background: var(--gold);
		color: var(--ink);
	}
	.comparison {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-8);
		padding-top: var(--space-8);
	}
	section {
		min-width: 0;
	}
	.measure {
		height: 0;
		overflow: hidden;
	}
	.face {
		display: flex;
		justify-content: center;
	}
	section h2 {
		text-align: center;
		color: var(--muted);
		margin-bottom: var(--space-6);
	}
	@media (max-width: 640px) {
		.comparison {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
