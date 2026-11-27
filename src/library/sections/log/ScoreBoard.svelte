<!-- Library section: ScoreBoard during a game with the current rules, and with the original rules (no landmark tiebreak). -->
<script>
	import ScoreBoard from '../../../lib/components/log/ScoreBoard.svelte';
	import { tiebreakLine } from '../../../lib/results.js';
	import Example from '../../Example.svelte';
	import Section from '../../Section.svelte';

	/** @type {import('../../../lib/results.js').ScoreRow[]} */
	const ROWS = [
		{
			seat: 2,
			name: 'Bo',
			civ: 'Militants',
			place: 1,
			vp: 41,
			sources: [
				{ id: 'income', label: 'Income turn scoring', vp: 18 },
				{ id: 'tracks', label: 'Advancement rewards', vp: 12 },
				{ id: 'map', label: 'Exploring and conquering', vp: 11 },
			],
			resources: 3,
			landmark: 'Barracks',
			tiebreak: tiebreakLine('Barracks', 3),
		},
		{
			seat: 1,
			name: 'Ana',
			civ: 'Alchemists',
			place: 2,
			vp: 37,
			sources: [
				{ id: 'income', label: 'Income turn scoring', vp: 20 },
				{ id: 'tapestry', label: 'Tapestry effects', vp: 12 },
				{ id: 'civ', label: 'Civilization abilities', vp: 5 },
			],
			resources: 5,
			landmark: null,
			tiebreak: tiebreakLine(null, 5),
		},
		{
			seat: 3,
			name: 'Cy',
			civ: 'Nomads',
			place: 3,
			vp: 0,
			sources: [],
			resources: 4,
			landmark: null,
			tiebreak: tiebreakLine(null, 4),
		},
	];

	/** The same rows under the original rules, which compare no landmarks. */
	const ORIGINAL = ROWS.map(({ landmark: _landmark, ...row }) => ({
		...row,
		tiebreak: tiebreakLine(undefined, row.resources),
	}));
</script>

<Section
	name="ScoreBoard"
	area="log"
	description="The scores during play: the players by VP, the viewer marked with their colour, each with where the VP came from (VpSources) and the tiebreak values of the table's rules, worded by scoreboard() (the tallest landmark only under the current rules, then the resources).">
	<div
		class="comparison"
		aria-label="Live scores workbench">
		<section>
			<h3>Previous layout</h3>
			<ScoreBoard
				rows={ROWS}
				you={1} />
		</section>
		<section>
			<h3>Live scores · click a player</h3>
			<ScoreBoard
				rows={ROWS}
				you={1}
				collapsible />
		</section>
	</div>
	<Example label={'rows={original rules: no landmark tiebreak}'}>
		<div style="width: 420px">
			<ScoreBoard rows={ORIGINAL} />
		</div>
	</Example>
</Section>

<style>
	.comparison {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr));
		gap: var(--space-8);
		max-width: 880px;
	}
	.comparison h3 {
		color: var(--gold);
		font-size: var(--font-size-base);
	}
</style>
