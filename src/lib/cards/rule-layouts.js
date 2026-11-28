// Layouts for cards whose timing, choices or scoring benefit from separate rows.
/** @typedef {{ title: string, text: string, symbols: string[], secondSymbols?: string[], terrainRewards?: boolean, actionArt?: string, treatment?: 'trigger'|'optional'|'slot'|'space-slot'|'outcome'|'exchange' }} RuleRow */
/** @type {Record<string, {family: 'tapestry'|'civ', name: string, incomeSymbols?: string[], rows: RuleRow[]}>} */
export const RULE_LAYOUTS = {
	'high-council': {
		family: 'tapestry',
		name: 'High Council',
		rows: [
			{
				title: 'Starting with you',
				text: 'Each player may reveal a Trap or another response card to gain 1 resource of their choice.',
				symbols: ['resource-24/any'],
			},
			{
				title: 'At least one opponent reveals',
				text: 'Gain 10 VP.',
				symbols: ['symbol/victory-points', '10'],
				treatment: 'trigger',
			},
			{
				title: 'No opponent reveals',
				text: 'Gain an income building of your choice.',
				symbols: ['any-building'],
				treatment: 'trigger',
			},
		],
	},
	'generation-ships': {
		family: 'tapestry',
		name: 'Generation Ships',
		rows: [
			{
				title: 'Draw 3 space tiles',
				text: 'Choose 1 to keep and shuffle the others back.',
				symbols: Array(3).fill('symbol/space-tile'),
			},
			{
				title: 'Keep one',
				text: 'Place the chosen tile on your income mat’s overlay.',
				symbols: [],
				treatment: 'space-slot',
			},
			{
				title: 'Income turn 5',
				text: 'Explore the stored tile. If the Arts track is in play, you may instead discard it to gain 1 inspiration tile.',
				symbols: ['symbol/explore-space'],
				treatment: 'trigger',
			},
		],
	},
	guilds: {
		family: 'tapestry',
		name: 'Guilds',
		rows: [
			{
				title: 'Make one trade',
				text: 'Choose one direction and one amount.',
				symbols: [],
			},
			{
				title: 'Spend VP',
				text: 'Pay 5, 10 or 15 VP to gain 1, 2 or 3 resources of your choice, respectively.',
				symbols: ['resource-quad'],
				treatment: 'exchange',
			},
			{
				title: 'Spend resources',
				text: 'Pay 1, 2 or 3 resources of your choice to gain 5, 10 or 15 VP, respectively.',
				symbols: ['symbol/victory-points'],
				treatment: 'exchange',
			},
		],
	},
	monuments: {
		family: 'tapestry',
		name: 'Monuments',
		rows: [
			{
				title: 'Build on this card',
				text: 'You may place income buildings and landmarks on these squares instead of in your capital. A landmark may hang over the edge.',
				symbols: [],
			},
			{
				title: 'When every square is covered',
				text: 'Choose 8 VP or one of each resource: culture, coin, food and worker.',
				symbols: ['symbol/victory-points', '8'],
				secondSymbols: ['resource-quad'],
				treatment: 'trigger',
			},
		],
	},
	'star-chamber': {
		family: 'tapestry',
		name: 'Star Chamber',
		rows: [
			{
				title: 'Build on this card',
				text: 'You may place income buildings and landmarks on these squares instead of in your capital. A landmark may hang over the edge.',
				symbols: [],
			},
			{
				title: 'When every square is covered',
				text: 'Advance on any track and gain its benefit. You may take its bonus for free.',
				symbols: ['↷'],
				treatment: 'trigger',
			},
		],
	},
	'commercial-center': {
		family: 'tapestry',
		name: 'Commercial Center',
		rows: [
			{
				title: 'Build on this card',
				text: 'You may place income buildings and landmarks here instead of in your capital city.',
				symbols: [],
			},
			{
				title: 'For each square you cover',
				text: 'Choose its printed benefit or gain 3 VP. Make this choice separately for each covered square.',
				symbols: ['symbol/victory-points', '3'],
				treatment: 'trigger',
			},
		],
	},
	psionics: {
		family: 'civ',
		name: 'Psionics',
		rows: [
			{
				title: 'Random draw or die roll',
				text: 'Draw one extra from the deck or stack, or roll the die one extra time. Choose the one you keep. This adds to other extra draws and rolls.',
				symbols: [],
			},
		],
	},

	'steam-tycoon': {
		family: 'tapestry',
		name: 'Steam Tycoon',
		rows: [
			{
				title: 'You · face-up display',
				text: 'Invent a face-up tech card, then upgrade that same card.',
				symbols: ['symbol/tech-card', '↥'],
			},
			{
				title: 'Then each neighbour · deck',
				text: 'Each of your neighbours invents the top card of the tech deck.',
				symbols: ['symbol/tech-card'],
				treatment: 'trigger',
			},
		],
	},
	'trade-economy': {
		family: 'tapestry',
		name: 'Trade Economy',
		rows: [
			{
				title: 'Choose an opponent’s track space',
				text: 'Choose a space currently occupied by an opponent on any track. Gain the space’s benefit.',
				symbols: [],
			},
			{
				title: 'That opponent · optional bonus',
				text: 'If the chosen space has a bonus, that opponent may take it for free.',
				symbols: [],
				treatment: 'optional',
			},
		],
	},
	trap: {
		family: 'tapestry',
		name: 'Trap',
		incomeSymbols: ['symbol/victory-points', '10'],
		rows: [
			{
				title: 'When an opponent tries to conquer your territory',
				text: 'You may discard this card. Keep control, topple the attacking outpost and gain 1 resource of your choice.',
				symbols: ['piece/outpost-toppled', '+', 'resource-24/any'],
				treatment: 'trigger',
			},
			{
				title: 'The attacker',
				text: 'They still gain the benefit of one conquer die.',
				symbols: ['die/red-body', '/', 'die/black-body'],
			},
		],
	},
	'double-cross': {
		family: 'tapestry',
		name: 'Double Cross',
		incomeSymbols: [
			'symbol/victory-points',
			'9',
			'+',
			'symbol/territory-tile',
		],
		rows: [
			{
				title: 'When an opponent plays a Trap against your conquest',
				text: 'Discard Double Cross to cancel the Trap. Your outpost stays standing and theirs stays toppled. Gain 5 VP.',
				symbols: ['symbol/victory-points', '5'],
				treatment: 'trigger',
			},
		],
	},
	aliens: {
		family: 'civ',
		name: 'Aliens',
		rows: [
			{
				title: 'Start of income turns 2–5',
				text: 'If a space tile is on this mat, discard it from the game. Then choose one of the two options below.',
				symbols: ['symbol/space-tile'],
			},
			{
				title: 'Explore a space tile',
				text: 'Explore a space tile from your supply onto this mat and gain its benefit. If you just discarded a tile, first pay 1 resource of your choice.',
				symbols: ['symbol/explore-space'],
				treatment: 'outcome',
			},
			{
				title: 'Or gain a resource',
				text: 'Gain 1 resource of your choice.',
				symbols: ['resource-24/any'],
				treatment: 'outcome',
			},
		],
	},
	weefolk: {
		family: 'civ',
		name: 'Weefolk',
		rows: [
			{
				title: 'When gained and at the start of income turns 2–5',
				text: 'Give a token to an opponent, choosing an active one if possible. They place it on an open capital plot. In a full city it replaces an income building, which is set aside. It fills the plot for rows, columns and districts.',
				symbols: ['symbol/capital-city'],
			},
			{
				title: 'Income turns 2–4 · optional',
				text: 'You may pay 1 territory tile to gain an income building of your choice.',
				symbols: ['symbol/territory-tile', ':', 'any-building'],
				treatment: 'optional',
			},
			{
				title: 'Income turn 5 · after placing your token',
				text: 'For each of your tokens in an opponent’s city, score its row and its column. Each income building or landmark counts for 1 VP in each line it occupies. The token itself is not a building.',
				symbols: ['crossing-lines'],
				treatment: 'trigger',
			},
		],
	},

	exploitation: {
		family: 'tapestry',
		name: 'Exploitation',
		rows: [
			{
				title: 'Normal placement',
				text: 'When you place a territory tile on the map, gain its usual benefit and score its matching sides.',
				symbols: [
					'symbol/territory-tile',
					'+',
					'symbol/victory-points',
				],
				treatment: 'outcome',
			},
			{
				title: 'Double the benefit',
				text: 'You may gain the tile benefit twice instead. Score no VP for matching sides.',
				symbols: ['symbol/territory-tile', '×', '2'],
				treatment: 'outcome',
			},
		],
	},
	cartography: {
		family: 'tapestry',
		name: 'Cartography',
		rows: [
			{
				title: 'Draw and explore',
				text: 'Gain 1 territory tile and explore with that tile.',
				symbols: ['symbol/territory-tile', 'symbol/explore'],
			},
			{
				title: 'If this explore scored at least 3 VP',
				text: 'You may conquer the territory you just explored.',
				actionArt: 'piece/outpost',
				symbols: ['symbol/victory-points', '≥', '3'],
				treatment: 'optional',
			},
		],
	},
	alliance: {
		family: 'tapestry',
		name: 'Alliance',
		rows: [
			{
				title: 'Mutual protection',
				text: 'Choose an opponent. You cannot conquer each other’s territories.',
				symbols: ['no-conquest'],
			},
			{
				title: 'When your ally upgrades a tech card',
				text: 'After your ally gains the benefit, gain that same benefit.',
				symbols: ['symbol/tech-card'],
				treatment: 'trigger',
			},
		],
	},
	merfolk: {
		family: 'civ',
		name: 'Merfolk',
		rows: [
			{
				title: 'Start of income turns 2–4',
				text: 'Gain 1 tapestry card. Keep up to 2 in hand and tuck the rest under this mat. Only you may look at them. You cannot play, spend or score them while submerged.',
				symbols: ['symbol/tapestry-card'],
				treatment: 'trigger',
			},
			{
				title: 'Income turn 5',
				text: 'At the start, gain 1 tapestry card and return every submerged card to your hand. At the end, keep up to 5 cards and discard the rest.',
				symbols: ['symbol/tapestry-card'],
				treatment: 'trigger',
			},
			{
				title: 'After income turn 5 · discard',
				text: 'Each turn, choose one option. Discard one or more cards for 5 VP each, or play a card as described below.',
				symbols: [
					'symbol/victory-points',
					'5',
					'×',
					'symbol/tapestry-card',
				],
				treatment: 'outcome',
			},
			{
				title: 'Or play a When Played card',
				text: 'Play it on your era-4 stack. A Trap qualifies. Gain its left charm if present and use any reserved item immediately. Your era-4 card stays active until covered.',
				symbols: ['symbol/tapestry-card'],
				treatment: 'outcome',
			},
		],
	},
	capitalism: {
		family: 'tapestry',
		name: 'Capitalism',
		rows: [
			{
				title: 'When you gain income',
				text: 'Gain 2 VP for each coin earned in that income.',
				symbols: [
					'symbol/victory-points',
					'2',
					'×',
					'resource-24/coin',
				],
				treatment: 'trigger',
			},
			{
				title: 'When you gain a Market',
				text: 'Also gain 1 coin.',
				symbols: ['building/market', '+', 'resource-24/coin'],
				treatment: 'trigger',
			},
		],
	},
	revisionism: {
		family: 'tapestry',
		name: 'Revisionism',
		rows: [
			{
				title: 'You gain a track landmark',
				text: 'Also gain 1 resource of your choice.',
				symbols: ['resource-24/any'],
				treatment: 'trigger',
			},
			{
				title: 'You reach an already claimed landmark',
				text: 'Gain an Armory when you reach that track landmark space.',
				symbols: ['building/armory'],
				treatment: 'trigger',
			},
		],
	},
	'golden-age': {
		family: 'tapestry',
		name: 'Golden Age',
		rows: [
			{
				title: 'Tech upgrades',
				text: 'Ignore the prerequisites for upgrading tech cards.',
				symbols: ['symbol/tech-card'],
			},
			{
				title: 'Whenever you upgrade',
				text: 'Gain 3 VP each time you upgrade a tech card.',
				symbols: ['symbol/victory-points', '3'],
				treatment: 'trigger',
			},
		],
	},

	colonialism: {
		family: 'tapestry',
		name: 'Colonialism',
		rows: [
			{
				title: 'Choose a territory tile you control',
				text: 'Gain the resource for each different land terrain on that tile. Count each terrain once, including land on the island.',
				symbols: [],
				terrainRewards: true,
			},
		],
	},
	'olympic-host': {
		family: 'tapestry',
		name: 'Olympic Host',
		rows: [
			{
				title: 'Each player, starting with you',
				text: 'Each player may pay 1 worker to gain 10 VP.',
				symbols: [
					'resource-24/worker',
					':',
					'symbol/victory-points',
					'10',
				],
				treatment: 'optional',
			},
			{
				title: 'At least one opponent pays',
				text: 'Gain one income building of your choice from your income mat.',
				symbols: ['any-building'],
				treatment: 'outcome',
			},
			{
				title: 'No opponent pays',
				text: 'Gain 1 coin.',
				symbols: ['resource-24/coin'],
				treatment: 'outcome',
			},
		],
	},
	advisors: {
		family: 'civ',
		name: 'Advisors',
		rows: [
			{
				title: 'Start of income turns 2–5',
				text: 'First score 1 VP per tapestry card in your hand.',
				symbols: [
					'symbol/victory-points',
					'1',
					'×',
					'symbol/tapestry-card',
				],
				treatment: 'trigger',
			},
			{
				title: 'Then check your hand',
				text: 'If you hold more than 4, choose cards to discard until 4 remain. Gain 1 resource of your choice if you discarded any.',
				symbols: ['resource-24/any'],
			},
			{
				title: 'A neighbour would draw a tapestry',
				text: 'During their advance turn, you may give them a card from your hand instead. Then draw 1 tapestry card yourself. This ability ends when you finish the game.',
				symbols: ['symbol/tapestry-card'],
				treatment: 'optional',
			},
		],
	},
	'age-of-wonders': {
		family: 'tapestry',
		name: 'Age of Wonders',
		rows: [
			{
				title: 'Fewest landmarks',
				text: 'If you own fewer than every opponent, gain 2 resources of your choice.',
				symbols: ['resource-24/any', 'resource-24/any'],
				treatment: 'outcome',
			},
			{
				title: 'Most landmarks',
				text: 'If you own more than every opponent, gain 12 VP.',
				symbols: ['symbol/victory-points', '12'],
				treatment: 'outcome',
			},
			{
				title: 'Otherwise',
				text: 'If you rank between opponents, tie, or have no opponent, gain 1 resource of your choice and 6 VP.',
				symbols: ['resource-24/any', '+', 'symbol/victory-points', '6'],
				treatment: 'outcome',
			},
		],
	},
	empiricism: {
		family: 'tapestry',
		name: 'Empiricism',
		rows: [
			{
				title: 'Advance on Science',
				text: 'Whenever you advance on Science, gain 2 VP.',
				symbols: ['track/science', 'symbol/victory-points', '2'],
				treatment: 'trigger',
			},
			{
				title: 'Roll the science die',
				text: 'Whenever you roll it, roll twice and choose one result.',
				symbols: ['symbol/science-die', 'symbol/science-die'],
				treatment: 'trigger',
			},
		],
	},
	illuminati: {
		family: 'civ',
		name: 'Illuminati',
		rows: [
			{
				title: 'An opponent rolls a die from your mat',
				text: 'Remove that die. Before they use it, gain its conquer result or, for the science die, you may advance on the rolled track without its benefit. Your own rolls earn nothing.',
				symbols: [],
				treatment: 'trigger',
			},
			{
				title: 'Start of income turns 2–5',
				text: 'Score 6 VP per die still here, then return all three dice.',
				symbols: ['symbol/victory-points', '6'],
				treatment: 'trigger',
			},
		],
	},
	'age-of-sail': {
		family: 'tapestry',
		name: 'Age of Sail',
		rows: [
			{
				title: 'Whenever you explore',
				text: 'Draw 3 territory tiles in total.',
				symbols: [
					'symbol/territory-tile',
					'symbol/territory-tile',
					'symbol/territory-tile',
				],
			},
			{
				title: 'Before placing a tile',
				text: 'You may give 1 territory tile to an opponent to gain 3 VP.',
				symbols: [
					'symbol/territory-tile',
					':',
					'symbol/victory-points',
					'3',
				],
				treatment: 'optional',
			},
		],
	},
	'broker-of-peace': {
		family: 'tapestry',
		name: 'Broker of Peace',
		rows: [
			{
				title: 'Your Military track',
				text: 'You cannot advance on Military.',
				symbols: ['track/military'],
			},
			{
				title: 'An opponent advances on Military',
				text: 'Gain 3 VP each time.',
				symbols: ['symbol/victory-points', '3'],
				treatment: 'trigger',
			},
		],
	},
	'dark-ages': {
		family: 'tapestry',
		name: 'Dark Ages',
		rows: [
			{
				title: 'Three different tracks',
				text: 'Go back 1 space on each, if you can.',
				symbols: ['↶'],
			},
			{
				title: 'Then, the remaining track',
				text: 'Advance 3 times without benefits or bonuses.',
				symbols: ['↷', '3'],
			},
		],
	},
	'ghost-towns': {
		family: 'tapestry',
		name: 'Ghost Towns',
		rows: [
			{
				title: 'When played',
				text: 'Place a reminder token on your income mat’s overlay.',
				symbols: [],
				treatment: 'slot',
			},
			{
				title: 'Income turn 5',
				text: 'Score 3 VP for each income building still on your income mat.',
				symbols: ['symbol/victory-points', '3', '×', 'any-building'],
				treatment: 'trigger',
			},
		],
	},
	'elder-ones': {
		family: 'civ',
		name: 'Elder Ones',
		rows: [
			{
				title: 'Start of income turns 2–4',
				text: 'Choose 1 resource of your choice or 2 tapestry cards.',
				symbols: [
					'resource-24/any',
					'/',
					'symbol/tapestry-card',
					'symbol/tapestry-card',
				],
				treatment: 'trigger',
			},
			{
				title: 'Start of income turn 5',
				text: 'Discard up to 6 tapestry cards. Gain 2 resources of your choice for each card discarded.',
				symbols: [
					'symbol/tapestry-card',
					':',
					'resource-24/any',
					'resource-24/any',
				],
				treatment: 'trigger',
			},
			{
				title: 'After your last income',
				text: 'Take advance turns in turn order until you cannot advance. Each landmark you gain scores 10 VP.',
				symbols: ['symbol/victory-points', '10'],
				treatment: 'trigger',
			},
		],
	},
	gamblers: {
		family: 'civ',
		name: 'Gamblers',
		rows: [
			{
				title: 'Reveal 3 tapestry cards',
				text: 'At the end of income turn 1, play on Maker of Fire. At the start of income turns 2–4, play on the new era slot before covering it with your era card.',
				symbols: [
					'symbol/tapestry-card',
					'symbol/tapestry-card',
					'symbol/tapestry-card',
				],
			},
			{
				title: 'When Played card revealed',
				text: 'Play one, resolve as much of its effect as possible, and discard the other cards.',
				symbols: ['symbol/tapestry-card'],
				treatment: 'trigger',
			},
			{
				title: 'None revealed',
				text: 'Keep 1 of the revealed cards in your hand and discard the rest.',
				symbols: [],
				treatment: 'trigger',
			},
		],
	},
};

/** Present the canonical printed rules, keeping qualifications with the action they modify.
 * @param {string} copy
 * @returns {RuleRow[]}
 */
export function printedRuleRows(copy) {
	return copy
		.split(
			/(?<=\.) (?=Whenever |On income turn 5, |At the end of |After |Each time |The first and only time |(?:Military or Exploration|Science or Technology|Exploration|Military|Science|Technology|Arts):)/
		)
		.map((paragraph) => {
			const trigger =
				/^(When(?:ever)? [^,]+|On income turn 5|At the end of [^,]+|After [^,]+|Each time you do|The first and only time you do), (.+)$/.exec(
					paragraph
				);
			const track =
				/^(Military or Exploration|Science or Technology|Exploration|Military|Science|Technology|Arts): (.+)$/.exec(
					paragraph
				);
			const parts = trigger ?? track;
			const text = parts
				? parts[2][0].toUpperCase() + parts[2].slice(1)
				: paragraph;
			const score = /^Gain (\d+) VP(?:\.| (?:per|for each) )/.exec(text);
			return {
				title: parts?.[1] ?? '',
				text,
				symbols: score ? ['symbol/victory-points', score[1]] : [],
				treatment: trigger ? 'trigger' : score ? 'outcome' : undefined,
			};
		});
}
