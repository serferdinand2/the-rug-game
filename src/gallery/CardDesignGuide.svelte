<script>
	import { tick } from 'svelte';
	import { guidePages } from './design-guide.js';
	import { galleryAssets } from './gallery-data.js';
	import CivilizationCard from '../lib/components/player/CivilizationCard.svelte';
	import TapestryCard from '../lib/components/player/TapestryCard.svelte';
	import ScaledCard from '../lib/components/player/ScaledCard.svelte';
	import { CARD_SIZES } from '../lib/cards/card-sizes.js';

	const chapters = [...new Set(guidePages.map((page) => page.chapter))];
	function currentPage() {
		return Math.max(
			0,
			guidePages.findIndex((page) => page.id === location.hash.slice(1))
		);
	}
	let index = $state(currentPage());
	const page = $derived(guidePages[index]);
	const asset = $derived(
		galleryAssets({ group: page.family }).find(
			(entry) => entry.id === page.family + '/' + page.card
		)
	);
	const width = $derived(
		(page.family === 'civ' ? CARD_SIZES.civilization : CARD_SIZES.tapestry)
			.width
	);
	let available = $state(0);
	/** @type {HTMLDivElement} */
	let example;
	$effect(() => {
		const selector = page.selector;
		let active = true;
		tick().then(() => {
			if (active)
				example
					.querySelectorAll(selector)
					.forEach((node) => node.classList.add('guide-mark'));
		});
		return () => {
			active = false;
		};
	});
</script>

<svelte:head><title>Card design guide · The Rug Game</title></svelte:head>
<svelte:window onhashchange={() => (index = currentPage())} />
<main>
	<header>
		<a href={'/cards.html?workbench#' + page.card}
			>← Card layout workbench</a>
		<h1>Card design guide</h1>
	</header>
	<div class="spread">
		<article aria-live="polite">
			<label
				>Contents
				<select
					value={page.id}
					onchange={(event) =>
						(location.hash = event.currentTarget.value)}>
					{#each chapters as chapter}
						<optgroup label={chapter}>
							{#each guidePages.filter((item) => item.chapter === chapter) as item}
								<option value={item.id}>{item.title}</option>
							{/each}
						</optgroup>
					{/each}
				</select>
			</label>
			<p class="chapter">{page.chapter}</p>
			<h2>{page.title}</h2>
			<p class="rule">{page.rule}</p>
			<p class="key">
				Outlined in red on <a
					href={'/cards.html?workbench#' + page.card}
					>{asset?.name}</a>
			</p>
			<nav aria-label="Booklet pages">
				{#if index > 0}<a
						rel="prev"
						href={'#' + guidePages[index - 1].id}>← Previous</a
					>{/if}
				<span>{index + 1} / {guidePages.length}</span>
				{#if index + 1 < guidePages.length}<a
						rel="next"
						href={'#' + guidePages[index + 1].id}>Next →</a
					>{/if}
			</nav>
		</article>
		<div
			class="example"
			bind:this={example}
			bind:clientWidth={available}>
			{#key page.id}
				<ScaledCard
					{width}
					scale={available
						? Math.min(1, (available - 12) / width)
						: 1}>
					{#if page.family === 'civ'}<CivilizationCard
							id={page.card}
							state="play" />
					{:else}<TapestryCard
							id={page.card}
							storedSpace={page.card === 'generation-ships'
								? 5
								: undefined}
							ally={page.card === 'alliance'
								? { seat: 2, name: 'Player 2' }
								: null} />{/if}
				</ScaledCard>
			{/key}
		</div>
	</div>
</main>

<style>
	main {
		max-width: 1000px;
		margin: auto;
		padding: clamp(12px, 4vw, 48px);
		color: var(--text);
	}
	h1,
	h2 {
		font-family: var(--font-title);
		color: var(--gold);
	}
	h1 {
		font-size: var(--font-size-5xl);
		margin: var(--space-6) 0;
	}
	h2 {
		margin: var(--space-3) 0;
		font-size: var(--font-size-4xl);
	}
	a {
		color: var(--gold);
	}
	.spread {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
		gap: var(--space-8);
		padding-block: var(--space-8);
		border-top: 1px solid var(--line);
	}
	label {
		display: grid;
		gap: var(--space-3);
	}
	select {
		font: inherit;
		color: var(--text);
		background: var(--control);
		border: 1px solid var(--line-strong);
		width: 100%;
		padding: var(--space-4);
	}
	.chapter {
		margin: var(--space-8) 0 0;
		color: var(--muted);
	}
	.rule {
		line-height: 1.5;
	}
	.key {
		color: var(--muted);
	}
	nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		border-top: 1px solid var(--line);
		padding-top: var(--space-5);
	}
	.example {
		min-width: 0;
		display: flex;
		justify-content: center;
		align-items: flex-start;
		padding-top: var(--space-3);
	}
	.example :global(.guide-mark) {
		outline: 3px solid var(--guide-highlight);
		outline-offset: -2px;
	}
	@media (max-width: 700px) {
		.spread {
			grid-template-columns: 1fr;
		}
	}
</style>
