// Words for the engine's events, for the table log (#29 design §5): one plain sentence for each event worth reading.
import { ADVANCED_MATS, CAPITAL_MATS } from './engine/data/capitals.js';
import {
	BLACK_DIE,
	RED_DIE,
	SCIENCE_DIE,
	SCIENCE_D20,
} from './engine/data/dice.js';
import { VERSIONS } from './engine/game.js';
import { RESOURCE_CAP } from './engine/effects/gain.js';
import { describeCost } from './describe.js';
import { PROPHECIES, TINKERERS_OPTION_NAMES } from './decision-words.js';
import { landmarkGoalPhrase } from './cards/landmark-text.js';
import { LANDMARK_CARDS } from './engine/data/landmark-cards.js';
import { BUILDING_IDS } from './engine/data/ids.js';
import {
	article,
	capitalize,
	countWords,
	joinList,
	pluralOf,
	wordsOf,
} from './words.js';
import {
	achievementName,
	buildingName as plainBuildingName,
	expansionName,
	civilizationName as plainCivilizationName,
	hexName,
	landmarkName as plainLandmarkName,
	masterpieceName as plainMasterpieceName,
	seatName,
	spaceName as plainSpaceName,
	tapestryCardOf,
	tapestryName as plainTapestryName,
	techName as plainTechName,
	trackName as plainTrackName,
	variantName,
	versionName,
} from './game-names.js';

import { ASSETS } from './art/catalog.js';
import { TRACK_IDS, ARTS_TRACK } from './engine/data/ids.js';
import { TERRITORY_TILES } from './engine/data/territory-tiles.js';
import {
	SPACE_TILES,
	EXPANSION_SPACE_TILES,
} from './engine/data/space-tiles.js';
import { AUTOMA_CARDS } from './engine/data/automa-cards.js';
import { reservedWords } from './reserved-words.js';

/** @typedef {import('./describe.js').Table} Game - The game as view() gives it: the seats' names */
/** @typedef {{ type?: unknown, seq?: unknown, player?: unknown, secret?: unknown } & Record<string, any>} LogEvent */

/**
 * One line of the table log.
 * @typedef {Object} LogEntry
 * @property {number} seq - The event's number
 * @property {number | null} player - The seat the line is about, for its colour; null for the whole table
 * @property {'turn' | 'income' | 'line' | 'notice'} kind - turn: a turnStarted divider; income: an income turn
 *   starting; notice: timedOut, undone, gameEnded, playerFinished; line: everything else
 * @property {LogPart[]} [parts] - Text fragments with references to objects actually named in the sentence
 * @property {string} text - One sentence ending with a full stop, such as "Ana advanced to Ships on Exploration."
 */

/**
 * The words of one event type: a sentence, or null when this event of the type says nothing worth reading.
 * @typedef {(event: Record<string, any>, game: Game | undefined, name: string) => string | null} Words
 */

/** @type {Readonly<Record<string, string>>} */ ({
	original: 'Original 2019 rules',
	current: 'Current official rules',
});

/** Where VP came from, as the end of a VP line says it (#29 design §2); other says nothing. */
const VP_FROM = /** @type {Readonly<Record<string, string>>} */ ({
	tracks: 'from the tracks',
	tapestry: 'from a tapestry card',
	tech: 'from a tech card',
	map: 'on the map',
	civ: 'from their civilization',
	income: 'in their income turn',
	capital: 'for their capital',
	achievements: 'for an achievement',
});

/** The event kinds that are table notices rather than plain lines. */
const NOTICES = ['timedOut', 'undone', 'gameEnded', 'playerFinished'];

/** @param {unknown} kind */
const huckstersItemName = (kind) =>
	/** @type {Record<string, string>} */ ({
		tech: 'technology card',
		masterpiece: 'masterpiece',
		tapestry: 'tapestry card',
		space: 'space tile',
		territory: 'territory tile',
	})[String(kind)] ?? 'item';

/** Every event type the log deliberately leaves out: bookkeeping a reader learns nothing from. */
export const SILENT = new Set([
	// Its visible income action already explains the bot's internal chart steps.
	'botIncomeStep',
	// A space's benefit follows it as its own lines.
	'spaceActivated',
	// Lithium-Ion Battery's second use this turn: nothing happens.
	'oncePerTurnUsed',
	// Deck reshuffles.
	'deckShuffled',
	'techDeckShuffled',
	'masterpieceDeckShuffled',
	// The end of setup; the first turn's divider follows.
	'setupDone',
	// The move or income turn that follows says which turn was chosen.
	'turnChosen',
	// Every neighbour holding a card is asked about Spymaster (R127): a decline is no news.
	'spymasterDeclined',
]);

/**
 * Whether a value is a plain object.
 * @param {unknown} value
 * @returns {value is Record<string, any>}
 */
function isRecord(value) {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Whether a value is a whole number of things.
 * @param {unknown} value
 * @returns {value is number}
 */
function isCount(value) {
	return Number.isInteger(value) && /** @type {number} */ (value) >= 0;
}

/**
 * Whether a value is a seat number.
 * @param {unknown} value
 * @returns {value is number}
 */
function isSeat(value) {
	return isCount(value) && value >= 1;
}

/**
 * The strings of a list, or none when it isn't one.
 * @param {unknown} value
 * @returns {string[]}
 */
function strings(value) {
	return Array.isArray(value)
		? value.filter((item) => typeof item === 'string')
		: [];
}

/**
 * Resources in words, such as "1 coin and 2 food"; null when there are none.
 * @param {unknown} resources
 * @returns {string | null}
 */
function resourceWords(resources) {
	if (!isRecord(resources)) {
		return null;
	}
	const words = describeCost(resources);
	return words === 'Nothing' ? null : words;
}

/** @typedef {{ kind: string, id: string }} LogObject */
/** @typedef {{ text: string, object?: LogObject }} LogPart */
const ART_IDS = new Set(ASSETS.map(({ id }) => id));
const SPACE_TILE_IDS = new Set(
	[...SPACE_TILES, ...EXPANSION_SPACE_TILES].map(({ id }) => id)
);

/**
 * The same wording rules can emit plain names or mark the exact names that came from game objects.
 * @param {(label: string, object: LogObject) => string} [reference]
 * @returns {Record<string, Words>}
 */
function eventWords(reference) {
	/** @param {string} kind @param {unknown} id @param {string} label */
	function object(kind, id, label) {
		if (!reference) {
			return label;
		}
		const track =
			kind === 'space' && typeof id === 'string' ? id.split(':')[0] : id;
		const known =
			kind === 'mat' ||
			(kind === 'territory' &&
				TERRITORY_TILES.some((tile) => tile.id === id)) ||
			(kind === 'space-tile' &&
				typeof id === 'number' &&
				SPACE_TILE_IDS.has(id)) ||
			(kind === 'automa' &&
				AUTOMA_CARDS.some((card) => card.id === id)) ||
			((kind === 'track' || kind === 'space') &&
				[...TRACK_IDS, ARTS_TRACK].includes(
					/** @type {any} */ (track)
				)) ||
			(kind === 'tapestry' && Boolean(tapestryCardOf(id))) ||
			ART_IDS.has(`${kind}/${id}`);
		return known ? reference(label, { kind, id: String(id) }) : label;
	}

	/** @param {unknown} id */
	const buildingName = (id) => object('building', id, plainBuildingName(id));
	/** @param {unknown} id */
	const civilizationName = (id) =>
		object('civ', id, plainCivilizationName(id));
	/** @param {unknown} id */
	const landmarkName = (id) => object('landmark', id, plainLandmarkName(id));
	/** @param {unknown} id */
	const landmarkCardName = (id) =>
		object('landmark-card', id, plainLandmarkName(id));
	/** @param {unknown} id */
	const landmarkCardWords = (id) =>
		typeof id === 'string' ? `the ${landmarkCardName(id)}` : 'a landmark';
	/** @param {unknown} id */
	const masterpieceName = (id) =>
		object('masterpiece', id, plainMasterpieceName(id));
	/** @param {unknown} id */
	const tapestryName = (id) => object('tapestry', id, plainTapestryName(id));
	/** @param {unknown} id */
	const techName = (id) => object('tech', id, plainTechName(id));
	/** @param {unknown} id */
	const trackName = (id) => object('track', id, plainTrackName(id));
	/** @param {unknown} track @param {unknown} space */
	const spaceName = (track, space) =>
		isCount(space) && space > 0 && space <= 12
			? object('space', `${track}:${space}`, plainSpaceName(track, space))
			: plainSpaceName(track, space);
	/** @param {unknown} stack @param {number} id @param {string} label */
	const tileName = (stack, id, label) =>
		object(stack === 'space' ? 'space-tile' : 'territory', id, label);

	/** @param {Record<string, any> | null | undefined} item */
	function reservedItemWords(item) {
		if (!isRecord(item)) {
			return reservedWords(item);
		}
		if (typeof item.building === 'string') {
			return buildingWords(item.building);
		}
		if (typeof item.tech === 'string') {
			return techName(item.tech);
		}
		if (typeof item.space === 'number') {
			return `space tile ${tileName('space', item.space, String(item.space))}`;
		}
		if (typeof item.masterpiece === 'string') {
			return masterpieceName(item.masterpiece);
		}
		return reservedWords(item);
	}

	/**
	 * A tapestry card as a log names it; a trap is "a trap".
	 * @param {unknown} id
	 * @returns {string}
	 */
	function tapestryWords(id) {
		return tapestryCardOf(id)?.id === 'trap'
			? object('tapestry', id, 'a trap')
			: tapestryName(id);
	}

	/**
	 * A civilization with its article: "the Historians", "The Chosen".
	 * @param {unknown} id
	 * @returns {string}
	 */
	function civWords(id) {
		const name = civilizationName(id);
		return /^(the|a|an) /i.test(name) ? name : `the ${name}`;
	}

	/**
	 * A capital mat's name from its number, such as "Mountain"; null for a number no mat has.
	 * @param {unknown} number
	 * @returns {string | null}
	 */
	function capitalName(number) {
		const mat = [...CAPITAL_MATS, ...ADVANCED_MATS].find(
			(item) => item.number === number
		);
		return mat ? object('mat', mat.number, mat.name) : null;
	}

	/**
	 * A landmark with its article: "the Lighthouse".
	 * @param {unknown} id
	 * @returns {string}
	 */
	function landmarkWords(id) {
		return typeof id === 'string'
			? `the ${landmarkName(id)}`
			: 'a landmark';
	}

	/**
	 * An income building with its article: "a Farm", "an Armory".
	 * @param {unknown} id
	 * @returns {string}
	 */
	function buildingWords(id) {
		if (typeof id !== 'string') {
			return 'an income building';
		}
		const name = buildingName(id);
		return `${article(name)} ${name}`;
	}

	/**
	 * A capital piece, `{ building }` or `{ landmark }`, with its article.
	 * @param {unknown} piece
	 * @returns {string}
	 */
	function pieceWords(piece) {
		if (isRecord(piece) && typeof piece.landmark === 'string') {
			return landmarkWords(piece.landmark);
		}
		return buildingWords(isRecord(piece) ? piece.building : undefined);
	}

	/**
	 * Territory or space tiles by number: "territory tile 26", "space tiles 3 and 7".
	 * @param {unknown} stack - 'territory' or 'space'
	 * @param {unknown} tiles
	 * @returns {string | null} Null for no tile
	 */
	function tileWords(stack, tiles) {
		const numbers = Array.isArray(tiles)
			? tiles.filter(isCount).map((id) => tileName(stack, id, String(id)))
			: [];
		if (numbers.length === 0) {
			return null;
		}
		const kind = stack === 'space' ? 'space' : 'territory';
		return `${kind} ${numbers.length === 1 ? 'tile' : 'tiles'} ${joinList(numbers)}`;
	}

	/**
	 * Where a tile went to or came from when it is a civilization's mat (the Aliens', #33): " onto their Aliens mat".
	 * @param {'onto' | 'from'} word
	 * @param {unknown} civ - The civilization, if any
	 * @returns {string} Empty for no civilization
	 */
	function matWords(word, civ) {
		return typeof civ === 'string'
			? ` ${word} their ${civilizationName(civ)} mat`
			: '';
	}

	/**
	 * What a Spies option took from a neighbour (#33), as the end of its sentence: "copied Alliance from Bo's income
	 * mat"; null for an event of another shape.
	 * @param {LogEvent} e - A spiesUsed event
	 * @param {string} from - The neighbour's name
	 * @returns {string | null}
	 */
	function spiesTook(e, from) {
		if (e.option === 1 && typeof e.card === 'string') {
			return `copied ${tapestryWords(e.card)} from ${from}'s income mat`;
		}
		if (
			e.option === 2 &&
			(e.stack === 'territory' || e.stack === 'space')
		) {
			const tile = tileWords(e.stack, [e.tile]);
			return tile
				? `took the benefit of ${tile} in ${from}'s supply`
				: null;
		}
		if (
			e.option === 3 &&
			typeof e.track === 'string' &&
			isCount(e.space) &&
			e.space > 0
		) {
			return `took the benefit of ${from}'s space, ${spaceName(e.track, e.space)} on ${trackName(e.track)}`;
		}
		if (
			e.option === 4 &&
			typeof e.card === 'string' &&
			(e.icon === 'circle' || e.icon === 'square')
		) {
			return `took the ${e.icon} benefit of ${from}'s ${techName(e.card)}`;
		}
		return null;
	}

	/**
	 * Whose a card or piece is, from its owner and the event's player: "their own" or "Bo's".
	 * @param {Game | undefined} game
	 * @param {unknown} owner
	 * @param {unknown} player
	 * @returns {string}
	 */
	function whose(game, owner, player) {
		return owner === player ? 'their own' : `${seatName(game, owner)}'s`;
	}

	/**
	 * A conquer die's face in words: "5 VP", "1 coin", "the territory's benefit".
	 * @param {unknown} face
	 * @returns {string}
	 */
	function faceWords(face) {
		if (!isRecord(face)) {
			return 'nothing';
		}
		if (isCount(face.vp)) {
			return `${face.vp} VP`;
		}
		if (isRecord(face.vp)) {
			return '1 VP for each territory';
		}
		if ('tileBenefit' in face) {
			return "the territory's benefit";
		}
		return resourceWords(face.gain) ?? 'nothing';
	}

	/**
	 * A THIS ERA ability, from an eraStarted or eraEnded event: "Monarchy", or "copy of Monarchy" when the ability is not
	 * the card's own (Espionage, Heralds).
	 * @param {Record<string, any>} event
	 * @returns {string}
	 */
	function eraWords(event) {
		if (typeof event.ability !== 'string') {
			return 'tapestry ability';
		}
		const ability = tapestryName(event.ability);
		return event.card === event.ability ? ability : `copy of ${ability}`;
	}

	/**
	 * What a Mystics prophecy counts, one and many: ['tech card', 'tech cards'].
	 * @param {unknown} category
	 * @returns {[string, string]}
	 */
	function prophecyNouns(category) {
		if (
			typeof category === 'string' &&
			Object.hasOwn(PROPHECIES, category)
		) {
			const [, one, many] = PROPHECIES[category];
			return [one, many];
		}
		return ['thing', 'things'];
	}

	/** @type {Record<string, Words>} */
	return {
		automaTrapSprung: (e, game, name) =>
			`${name} sprang a trap against ${seatName(game, e.attacker)} on ${hexName(e.hex)}.`,
		botDecisionCards: (e, game, name) =>
			isCount(e.pair?.trackCard) && isCount(e.pair?.tiebreakerCard)
				? `${name} revealed decision cards ${object('automa', e.pair.trackCard, String(e.pair.trackCard))} and ${object('automa', e.pair.tiebreakerCard, String(e.pair.tiebreakerCard))}.`
				: `${name} revealed Automa decision cards.`,
		techRefreshed: (e, game, name) =>
			`${name} refreshed the technology display.`,
		incomeTurnEnded: (e, game, name) =>
			isCount(e.turn) && e.turn > 0
				? `${name} ended income turn ${e.turn}.`
				: `${name} ended an income turn.`,
		botTapestryGained: (e, game, name) =>
			`${name} gained a face-down tapestry card.`,
		automaCharmsRevealed: (e, game, name) =>
			Array.isArray(e.cards) && isCount(e.total)
				? `${name} revealed ${countWords(e.cards.length, 'face-up charm', 'face-up charms')}; ${e.total} are showing.`
				: `${name} revealed face-up charms.`,
		automaTechReplaced: (e, game, name) =>
			typeof e.discarded === 'string' && typeof e.replacement === 'string'
				? `${name} replaced ${techName(e.discarded)} with ${techName(e.replacement)}.`
				: typeof e.discarded === 'string'
					? `${name} discarded ${techName(e.discarded)}; no replacement was available.`
					: `${name} replaced a technology card.`,
		huckstersPoolAdded: (e, game, name) => {
			const item = huckstersItemName(e.kind);
			return `${name} added a face-up ${item} to the Hucksters pool.`;
		},
		huckstersPoolTaken: (e, game, name) => {
			const item = huckstersItemName(e.kind);
			return `${name} took a face-up ${item} from ${seatName(game, e.owner)}'s Hucksters pool.`;
		},
		automaCharmTaken: (e, game, name) =>
			typeof e.card === 'string'
				? `${name} exchanged a tapestry card for ${tapestryName(e.card)} from ${seatName(game, e.bot)}'s Charmers.`
				: `${name} took a tapestry card from ${seatName(game, e.bot)}'s Charmers.`,
		twinImpactMoved: (e, game, name) =>
			isCount(e.to) && typeof e.track === 'string'
				? `${name}'s Twin Impact marker advanced to ${spaceName(e.track, e.to)} on ${trackName(e.track)}.`
				: `${name}'s Twin Impact marker advanced.`,
		botFavouriteChanged: (e, game, name) =>
			`${name} now favours ${trackName(e.track)}.`,
		botTrendyChanged: (e, game, name) =>
			`${name} marks ${trackName(e.track)} as its trendy track.`,
		botTrapDiscarded: (e, game, name) =>
			`${name} discarded ${tapestryName(e.card)} while defending.`,
		automaCivilizationChosen: (e, game, name) =>
			typeof e.civilization === 'string'
				? `${name} added the ${e.civilization} Automa civilization.`
				: `${name} chose an Automa civilization.`,
		// Setup.
		gameCreated(e, game) {
			const names = Array.isArray(e.seats)
				? e.seats
						.filter(isRecord)
						.map((s) =>
							typeof s.name === 'string' && s.name.trim() !== ''
								? s.name
								: seatName(game, s.seat)
						)
				: [];
			let text = 'A new game began';
			if (names.length > 0) {
				text += ` for ${joinList(names)}`;
			}
			if (VERSIONS.some((version) => version.id === e.version)) {
				text += ` under the ${versionName(e.version)}`;
			}
			const expansions = strings(e.expansions).map(expansionName);
			const variants = strings(e.variants).map((id) => variantName(id));
			const extras = [
				...(expansions.length > 0 ? [joinList(expansions)] : []),
				...(variants.length > 0
					? [
							`the ${variants.length === 1 ? 'variant' : 'variants'} ${joinList(variants)}`,
						]
					: []),
			];
			if (extras.length > 0) {
				text += `, with ${extras.join(' and ')}`;
			}
			return `${text}.`;
		},
		capitalDealt(e, game, name) {
			if (Array.isArray(e.options)) {
				const mats = e.options
					.map(capitalName)
					.filter((mat) => mat !== null);
				if (mats.length === 0) {
					return `${name} was dealt capital mats to choose from.`;
				}
				const noun = mats.length === 1 ? 'capital' : 'capitals';
				// With Arts & Architecture, the advanced mat dealt beside them (#36).
				const advanced = capitalName(e.advanced);
				return advanced
					? `${name} was dealt the ${joinList(mats)} ${noun}, and the advanced ${advanced}, to choose from.`
					: `${name} was dealt the ${joinList(mats)} ${noun} to choose from.`;
			}
			const mat = capitalName(e.capital);
			return mat
				? `${name} was dealt the ${mat} capital.`
				: `${name} was dealt a capital mat.`;
		},
		civsDealt(e, game, name) {
			const civs = strings(
				isRecord(e.secret) ? e.secret.civs : undefined
			);
			return civs.length > 0
				? `${name} was dealt ${joinList(civs.map(civWords))} to choose from.`
				: `${name} was dealt civilizations to choose from.`;
		},
		capitalChosen(e, game, name) {
			const mat = capitalName(
				isRecord(e.secret) ? e.secret.capital : null
			);
			return mat
				? `${name} chose the ${mat} capital.`
				: `${name} chose a capital.`;
		},
		civChosen(e, game, name) {
			const civ = isRecord(e.secret) ? e.secret.civ : undefined;
			return typeof civ === 'string'
				? `${name} chose ${civWords(civ)}.`
				: `${name} chose a civilization.`;
		},
		setupRevealed(e, game) {
			const picks = Array.isArray(e.picks)
				? e.picks.filter(isRecord).map((pick) => {
						const mat = capitalName(pick.capital);
						const things = [
							...(typeof pick.civ === 'string'
								? [civWords(pick.civ)]
								: []),
							...(mat ? [`the ${mat} capital`] : []),
						];
						const who = seatName(game, pick.seat);
						return things.length > 0
							? `${who} has ${joinList(things)}`
							: `${who} has nothing`;
					})
				: [];
			return picks.length > 0
				? `The picks were revealed: ${picks.join('; ')}.`
				: 'The picks were revealed.';
		},
		outpostsPlaced(e, game, name) {
			const n = isCount(e.count) ? e.count : 2;
			return `${name} started with ${countWords(n, 'outpost', 'outposts')} on ${hexName(e.hex)}.`;
		},
		firstPlayerChosen: (e, game, name) => `${name} goes first.`,

		// Turns.
		turnStarted: (e, game, name) => `${name}'s turn.`,
		incomeTurnStarted: (e, game, name) =>
			isCount(e.turn) && e.turn > 0
				? `${name} began income turn ${e.turn}.`
				: `${name} began an income turn.`,
		firstBonus: (e, game, name) =>
			isCount(e.era) && e.era > 0
				? `${name} was the first of their neighbours to reach era ${e.era}.`
				: `${name} was the first of their neighbours to reach this era.`,
		playerFinished: (e, game, name) => `${name} has finished playing.`,
		gameEnded(e, game) {
			const ranking =
				isRecord(e.result) && Array.isArray(e.result.ranking)
					? e.result.ranking.filter(isRecord)
					: [];
			const winners = ranking.filter((r) => r.place === 1);
			if (winners.length === 0) {
				return 'The game is over.';
			}
			const names = joinList(winners.map((r) => seatName(game, r.seat)));
			const vp = isCount(winners[0].vp)
				? ` with ${winners[0].vp} VP`
				: '';
			return winners.length === 1
				? `The game is over: ${names} won${vp}.`
				: `The game is over: ${names} share the win${vp}.`;
		},
		timedOut: (e, game, name) =>
			`${name}'s clock ran out; the rest of the turn was played for them.`,
		undone: (e, game, name) => `${name} took back a choice.`,

		// The tracks.
		tokenMoved(e, game, name) {
			const track = trackName(e.track);
			if (!isCount(e.to)) {
				return `${name} moved a token on ${track}.`;
			}
			if (e.to === 0) {
				return `${name} went back to the start of ${track}.`;
			}
			const space = spaceName(e.track, e.to);
			if (isCount(e.from) && e.to < e.from) {
				return `${name} went back to ${space} on ${track}.`;
			}
			return `${name} advanced to ${space} on ${track}.`;
		},
		tokenRestarted: (e, game, name) =>
			`${name} moved a token from ${trackName(e.from)} to the start of ${trackName(e.to)}.`,
		bonusPaid: (e, game, name) =>
			`${name} took the bonus of ${spaceName(e.track, e.space)}.`,
		benefitCopied: (e, game, name) =>
			`${name} copied the benefit of ${spaceName(e.track, e.space)} from ${seatName(game, e.from)}.`,
		scienceDieRolled: (e, game, name) =>
			`${name} rolled ${trackName(e.track)} on the science die.`,
		trackBlocked: (e, game, name) =>
			`${name} blocked their opponents from advancing on ${trackName(e.track)}.`,
		trackUnblocked: (e, game, name) =>
			`${name}'s block on ${trackName(e.track)} was lifted.`,
		achievementClaimed(e, game, name) {
			return typeof e.achievement === 'string'
				? `${name} claimed the achievement ${achievementName(e.achievement)}.`
				: `${name} claimed an achievement.`;
		},

		// Resources and VP.
		resourcesGained(e, game, name) {
			const gained = resourceWords(e.gained);
			const lost = resourceWords(e.lost);
			const over = lost
				? `${lost} went over the limit of ${RESOURCE_CAP}`
				: null;
			if (gained && over) {
				return `${name} gained ${gained}; ${over}.`;
			}
			if (gained) {
				return `${name} gained ${gained}.`;
			}
			return over ? `${name} gained nothing: ${over}.` : null;
		},
		resourcesPaid(e, game, name) {
			const paid = resourceWords(e.paid);
			return paid ? `${name} paid ${paid}.` : null;
		},
		resourcesLost(e, game, name) {
			const lost = resourceWords(e.lost);
			return lost ? `${name} lost ${lost}.` : null;
		},
		resourcesConverted(e, game, name) {
			const into = resourceWords(e.resources);
			if (!into) {
				return null;
			}
			const food = Object.values(e.resources).reduce(
				(sum, n) => sum + (isCount(n) ? n : 0),
				0
			);
			return `${name} converted ${food} food into ${into}.`;
		},
		vpGained(e, game, name) {
			if (!Number.isInteger(e.vp) || e.vp === 0) {
				return null;
			}
			const from =
				typeof e.source === 'string' && Object.hasOwn(VP_FROM, e.source)
					? ` ${VP_FROM[e.source]}`
					: '';
			return e.vp > 0
				? `${name} scored ${e.vp} VP${from}.`
				: `${name} lost ${-e.vp} VP${from}.`;
		},
		vpPaid: (e, game, name) =>
			isCount(e.vp) && e.vp > 0 ? `${name} paid ${e.vp} VP.` : null,
		tradeMade(e, game, name) {
			if (isSeat(e.host)) {
				return `${name} took up ${whose(game, e.host, e.player)} offer.`;
			}
			return `${name} made a trade.`;
		},
		noTrade: (e, game, name) => `${name} could not afford a trade.`,

		// The capital.
		buildingGained: (e, game, name) =>
			`${name} gained ${buildingWords(e.building)}.`,
		noBuildingLeft: (e, game, name) => {
			if (typeof e.building === 'string') {
				return `${name} had no ${buildingName(e.building)} left to gain.`;
			}
			// A choice whose every option was a used-up building (R117).
			const buildings = Array.isArray(e.buildings)
				? e.buildings.filter((b) => typeof b === 'string')
				: [];
			return buildings.length > 0
				? `${name} had no ${joinList(buildings.map(buildingName), 'or')} left to gain.`
				: `${name} had no income building left to gain.`;
		},
		buildingPlaced: (e, game, name) =>
			isCount(e.craftsmen)
				? `${name} placed ${buildingWords(e.building)} in Craftsmen column ${e.craftsmen + 1}.`
				: `${name} placed ${buildingWords(e.building)} in their capital.`,
		buildingsSwapped: (e, game, name) =>
			`${name} swapped two income buildings in their capital.`,
		landmarkGained: (e, game, name) =>
			`${name} gained ${landmarkWords(e.landmark)}.`,
		// The landmark-card draft and goal (#32); the cards drawn stay the drafter's secret.
		landmarkCardsDrawn: (e, game, name) =>
			isCount(e.count)
				? `${name} drew ${e.count} landmark cards.`
				: `${name} drew landmark cards.`,
		landmarkCardKept: (e, game, name) =>
			e.auto
				? `${name} kept the last landmark card, ${landmarkCardWords(e.card)}.`
				: `${name} kept ${landmarkCardWords(e.card)} landmark card.`,
		landmarkCardGoalMet: (e, game, name) =>
			LANDMARK_CARDS.some((card) => card.id === e.card)
				? `${name} met the ${landmarkCardName(e.card)} card's goal: ${landmarkGoalPhrase(e.card)}.`
				: `${name} met their landmark card's goal.`,
		noLandmarkLeft: (e, game, name) =>
			typeof e.landmark === 'string'
				? `${name} could not gain ${landmarkWords(e.landmark)}: it was already taken.`
				: `${name} found no track landmark left to gain.`,
		landmarkPlaced: (e, game, name) =>
			`${name} placed ${landmarkWords(e.landmark)} in their capital.`,
		placedBesideMat: (e, game, name) =>
			`${name} put ${pieceWords(e)} beside their capital mat.`,
		// Cloud City's move (R121, #36).
		buildingMoved: (e, game, name) =>
			`${name} moved ${pieceWords({ building: e.building })} to another cloud of their capital.`,
		// The Relentless (#37).
		relentlessToken: (e, game, name) =>
			isCount(e.tokens)
				? `${name} put a token on their Relentless mat: ${e.tokens} there.`
				: null,
		relentlessCashed: (e, game, name) =>
			isCount(e.tokens)
				? `${name} took ${e.tokens === 1 ? '1 token' : `${e.tokens} tokens`} off their Relentless mat.`
				: null,
		renegadesMoved: (e, game, name) =>
			isCount(e.at) && e.at >= 1 && e.at <= 4
				? `${name} moved their Renegades token to space ${['I', 'II', 'III', 'IV'][e.at - 1]}.`
				: null,
		gamblersRevealed(e, game, name) {
			const cards = strings(e.cards).map(tapestryWords);
			return cards.length > 0
				? `${name} revealed ${joinList(cards)} for the Gamblers.`
				: null;
		},
		itemCollected(e, game, name) {
			const what = {
				outpost: 'an outpost',
				house: 'a House',
				landmark: 'a landmark',
				tapestry: 'a tapestry card',
				territory: 'a territory tile',
				tech: 'a tech card',
			}[/** @type {string} */ (e.item)];
			return what
				? `${name} put ${what} on their ${object('civ', 'collectors', 'Collectors')} mat.`
				: null;
		},
		landmarkStored: (e, game, name) =>
			`${name} kept ${landmarkWords(e.landmark)} on their Urban Planners mat.`,
		landmarkUnstored: (e, game, name) =>
			`${name} took ${landmarkWords(e.landmark)} off their Urban Planners mat to place it.`,
		// Plague (#37).
		plagueDrawn: (e, game, name) =>
			typeof e.civ === 'string'
				? `${name} drew ${civWords(e.civ)} with Plague.`
				: null,
		piecePlacedOnMap: (e, game, name) =>
			e.parks === true
				? `${name} placed ${pieceWords(e.piece)} on ${hexName(e.hex)} with ${tapestryName('national-parks')}.`
				: `${name} placed ${pieceWords(e.piece)} on ${hexName(e.hex)}.`,
		// A&A's tapestry cards that hold pieces (#37).
		piecePlacedOnCard: (e, game, name) =>
			`${name} placed ${pieceWords(e)} on ${tapestryName(e.card)}.`,
		parksDieRolled: (e, game, name) =>
			e.die === 'red' || e.die === 'black'
				? `${name} rolled the ${e.die} conquer die for ${tapestryName('national-parks')}.`
				: null,
		cardPiecesMoved(e, game, name) {
			const pieces = strings(e.pieces).map((id) =>
				BUILDING_IDS.includes(/** @type {any} */ (id))
					? `its ${buildingName(id)}`
					: landmarkWords(id)
			);
			return pieces.length > 0
				? `${capitalize(tapestryName(e.card))} was covered: ${name} put ${joinList(pieces)} beside their capital mat.`
				: null;
		},
		// A&A's landmark tech cards (#37): the upgrade that follows has its own line.
		landmarkPlacedOnTech: (e, game, name) =>
			`${name} placed ${landmarkWords(e.landmark)} on ${techName(e.card)}.`,
		landmarkDiscarded: (e, game, name) =>
			`${name} discarded ${landmarkWords(e.landmark)} with ${techName(e.card)}.`,
		districtsCompleted(e, game, name) {
			const n = Array.isArray(e.districts) ? e.districts.length : 0;
			if (n === 0) {
				return null;
			}
			return n === 1
				? `${name} completed a district in their capital.`
				: `${name} completed ${n} districts in their capital.`;
		},
		// The Swamp's final-income penalty (R52, #36).
		lilyPadsCounted(e, game, name) {
			if (!isCount(e.pads) || !isCount(e.vp)) {
				return null;
			}
			return e.pads === 0
				? `${name}'s Swamp shows no lily pads, so they lose nothing.`
				: `${name} lost ${e.vp} VP for ${countWords(e.pads, 'lily pad', 'lily pads')} still showing in their Swamp.`;
		},
		districtsCleared(e, game, name) {
			const n = Array.isArray(e.districts) ? e.districts.length : 0;
			if (n === 0) {
				return null;
			}
			return n === 1
				? `${name} covered the last impassable plot of a district in their capital.`
				: `${name} covered the last impassable plots of ${n} districts in their capital.`;
		},
		capitalScored(e, game, name) {
			const parts = [
				...(isCount(e.rows) && e.rows > 0
					? [countWords(e.rows, 'complete row', 'complete rows')]
					: []),
				...(isCount(e.columns) && e.columns > 0
					? [
							countWords(
								e.columns,
								'complete column',
								'complete columns'
							),
						]
					: []),
				...(isCount(e.uniform) && e.uniform > 0
					? [
							countWords(
								e.uniform,
								'line of a single building type',
								'lines of a single building type'
							),
						]
					: []),
			];
			return parts.length > 0
				? `${name} scored their capital: ${joinList(parts)}.`
				: null;
		},

		// The map.
		explored(e, game, name) {
			const hex = hexName(e.hex);
			const placed = isCount(e.tile)
				? tileName('territory', e.tile, hex)
				: hex;
			const where = `${name} explored ${placed}`;
			return isCount(e.vp) && e.vp > 0
				? `${where}, matching ${countWords(e.vp, 'side', 'sides')}.`
				: `${where}.`;
		},
		noExplore: (e, game, name) => `${name} had nowhere to explore.`,
		spaceExplored(e, game, name) {
			const tile = isCount(e.tile)
				? `space tile ${tileName('space', e.tile, String(e.tile))}`
				: 'a space tile';
			return `${name} explored ${tile}${matWords('onto', e.civ)}.`;
		},
		noSpaceTile: (e, game, name) => `${name} had no space tile to explore.`,
		tilesGained(e, game, name) {
			const tiles = tileWords(e.stack, e.tiles);
			const kind = e.stack === 'space' ? 'space' : 'territory';
			return tiles
				? `${name} gained ${tiles}.`
				: `${name} found no ${kind} tile left to gain.`;
		},
		tilesDiscarded(e, game, name) {
			const tiles = tileWords(e.stack, e.tiles);
			return tiles
				? `${name} discarded ${tiles}${matWords('from', e.civ)}.`
				: null;
		},
		tileGiven: (e, game, name) =>
			isCount(e.tile)
				? `${name} gave territory tile ${tileName('territory', e.tile, String(e.tile))} to ${seatName(game, e.to)}.`
				: `${name} gave a territory tile to ${seatName(game, e.to)}.`,
		tileBenefit: (e, game, name) =>
			isCount(e.tile)
				? `${name} gained the benefit of territory tile ${tileName('territory', e.tile, String(e.tile))} on ${hexName(e.hex)}.`
				: `${name} gained no tile benefit: ${hexName(e.hex)} is a printed territory.`,
		outpostPlaced(e, game, name) {
			// Migration's (#37).
			if (typeof e.card === 'string') {
				return `${name} placed an outpost on ${hexName(e.hex)} with ${tapestryName(e.card)}.`;
			}
			if (e.militarism === true) {
				return `${name} placed an outpost on ${hexName(e.hex)} with ${tapestryName('militarism')}.`;
			}
			// The Infiltrators' outpost beside an opponent's, sharing the territory (#33).
			if (isCount(e.sharedWith)) {
				return `${name} placed an outpost on ${hexName(e.hex)} beside ${seatName(game, e.sharedWith)}'s, sharing the territory.`;
			}
			return `${name} placed an outpost on ${hexName(e.hex)}.`;
		},
		noOutpost: (e, game, name) => `${name} had no outpost left to place.`,
		outpostToppled: (e, game, name) =>
			`${name}'s outpost on ${hexName(e.hex)} was toppled by ${seatName(game, e.by)}.`,
		outpostRaised: (e, game, name) =>
			`${name}'s outpost on ${hexName(e.hex)} stood up again.`,
		noConquer: (e, game, name) => `${name} had nothing to conquer.`,
		responsePlayed(e, game, name) {
			const attacker = seatName(game, e.attacker);
			const where = hexName(e.hex);
			const card = tapestryWords(e.card);
			// With Plans & Ploys the attacker may still cancel a trap (#33), so the line says only that it was played.
			const counters =
				Array.isArray(game?.expansions) &&
				game.expansions.includes('pp');
			return card === 'a trap' && !counters
				? `${name}'s trap stopped ${attacker}'s conquest of ${where}.`
				: `${name} played ${card} against ${attacker}'s conquest of ${where}.`;
		},
		spymasterPlayed: (e, game, name) =>
			typeof e.track === 'string'
				? `${name} played ${tapestryName('spymaster')}: they advance on ${trackName(e.track)} at the end of the turn.`
				: `${name} played ${tapestryName('spymaster')}.`,
		responseDeclined: (e, game, name) =>
			`${name} did not respond to the conquest of ${hexName(e.hex)}.`,
		// Plans & Ploys' response cards (#33). The stolen card stays the thief's secret.
		counterPlayed: (e, game, name) =>
			`${name} played ${tapestryWords(e.card)} against ${seatName(game, e.defender)}'s trap on ${hexName(e.hex)}; the trap did nothing.`,
		counterDeclined: (e, game, name) =>
			`${name} let the trap on ${hexName(e.hex)} stand.`,
		tapestryStolen: (e, game, name) =>
			`${name} took a tapestry card from ${seatName(game, e.from)}'s hand.`,
		// The Advisors' gift (#33): the card is named only to them and to the neighbour who got it.
		tapestryGiven(e, game, name) {
			const [card] = strings(
				isRecord(e.secret) ? e.secret.cards : undefined
			);
			const to = seatName(game, e.to);
			return card
				? `${name} gave ${tapestryWords(card)} to ${to}.`
				: `${name} gave ${to} a tapestry card.`;
		},
		retreated: (e, game, name) =>
			`${name} retreated their outpost from ${hexName(e.hex)} to ${hexName(e.to)}.`,
		surprisePartyThrown: (e, game, name) =>
			`${name}'s ${tapestryName('surprise-party')} toppled ${seatName(game, e.attacker)}'s outpost on ${hexName(e.hex)}.`,
		surrenderRolled: (e, game, name) =>
			`${name} surrendered and rolled the conquer dice: red ${faceWords(isCount(e.red) ? RED_DIE[e.red] : undefined)}, black ${faceWords(isCount(e.black) ? BLACK_DIE[e.black] : undefined)}.`,
		conquered: (e, game, name) =>
			e.trapped === true
				? `${name}'s conquest of ${hexName(e.hex)} failed.`
				: `${name} conquered ${hexName(e.hex)}.`,
		conquerDiceRolled: (e, game, name) =>
			`${name} rolled the conquer dice: red ${faceWords(isCount(e.red) ? RED_DIE[e.red] : undefined)}, black ${faceWords(isCount(e.black) ? BLACK_DIE[e.black] : undefined)}.`,

		// Tapestry cards.
		cardsDrawn(e, game, name) {
			const cards = strings(
				isRecord(e.secret) ? e.secret.cards : undefined
			);
			if (cards.length > 0) {
				return `${name} drew ${joinList(cards.map(tapestryWords))}.`;
			}
			if (!isCount(e.count)) {
				return `${name} drew tapestry cards.`;
			}
			return e.count === 0
				? `${name} found no tapestry card left to draw.`
				: `${name} drew ${e.count === 1 ? 'a tapestry card' : `${e.count} tapestry cards`}.`;
		},
		cardsDiscarded(e, game, name) {
			const cards = strings(e.cards);
			if (cards.length === 0) {
				return null;
			}
			const named =
				e.deck === 'tech'
					? cards.map(techName)
					: cards.map(tapestryWords);
			return `${name} discarded ${joinList(named)}.`;
		},
		cardsRevealed(e, game, name) {
			const shown = strings(e.cards).map(tapestryWords);
			const found =
				typeof e.found === 'string' ? tapestryWords(e.found) : null;
			if (shown.length === 0) {
				return found
					? `${name} revealed and kept ${found}.`
					: `${name} found no tapestry card to reveal.`;
			}
			const discarded = `${name} revealed and discarded ${joinList(shown)}`;
			return found
				? `${discarded}, then kept ${found}.`
				: `${discarded}, and found no card to keep.`;
		},
		tapestryPlayed(e, game, name) {
			if (e.faceDown === true || typeof e.card !== 'string') {
				return `${name} played a tapestry card face down.`;
			}
			const card = tapestryWords(e.card);
			// R22: a trap played on an income turn is a tapestry card worth its VP.
			return card === 'a trap'
				? `${name} played a trap as a tapestry card.`
				: `${name} played ${card}.`;
		},
		noTapestryOnTop: (e, game, name) =>
			`${name} had no tapestry card to play.`,
		eraStarted: (e, game, name) =>
			`${name}'s ${eraWords(e)} took effect for this era.`,
		eraEnded: (e, game, name) => `${name}'s ${eraWords(e)} ended.`,
		partnerChosen: (e, game, name) =>
			typeof e.track === 'string'
				? `${name} chose ${seatName(game, e.opponent)} and ${trackName(e.track)} for this era.`
				: `${name} chose ${seatName(game, e.opponent)} as their partner for this era.`,
		noCopy: (e, game, name) => `${name} had no tapestry card to copy.`,
		noColonialism: (e, game, name) =>
			`${name} controlled no territory tile for Colonialism.`,
		// Status Quo (#33).
		noStatusQuo: (e, game, name) =>
			`${name} had no track bonus for Status Quo.`,
		freeBonus: (e, game, name) =>
			typeof e.track === 'string'
				? `${name} took the bonus of their ${trackName(e.track)} space for free.`
				: `${name} took a track bonus for free.`,
		noMove: (e, game, name) => `${name}'s tapestry card had no effect.`,

		// Tech cards.
		techInvented(e, game, name) {
			const card = techName(e.card);
			if (e.from === 'deck') {
				return `${name} invented ${card} from the deck.`;
			}
			// The Recyclers (#33).
			return e.from === 'discard'
				? `${name} invented ${card} from the discard pile.`
				: `${name} invented ${card}.`;
		},
		// The Recyclers' draw when they come in, 1 to keep (#33).
		techDrawn(e, game, name) {
			const cards = strings(
				isRecord(e.secret) ? e.secret.cards : undefined
			);
			if (cards.length > 0) {
				const drawn = joinList(cards.map(techName));
				return cards.length === 1
					? `${name} drew ${drawn}.`
					: `${name} drew ${drawn} to keep one.`;
			}
			if (!isCount(e.count)) {
				return `${name} drew tech cards.`;
			}
			if (e.count === 0) {
				return `${name} found no tech card left to draw.`;
			}
			return e.count === 1
				? `${name} drew a tech card.`
				: `${name} drew ${e.count} tech cards to keep one.`;
		},
		techRevealed: (e, game, name) => {
			const count = isCount(e.count)
				? countWords(e.count, 'tech card', 'tech cards')
				: 'tech cards';
			return typeof e.found === 'string'
				? `${name} revealed ${count} and found ${techName(e.found)}.`
				: `${name} revealed ${count} but found no landmark card.`;
		},
		benefitRepeated: (e, game, name) =>
			`${name} gained the benefit of ${spaceName(e.track, e.space)} again.`,
		noRegress: (e, game, name) => `${name} had no track to go back on.`,
		illuminatiPaid: (e, game, name) =>
			`${name}'s Illuminati profit from ${seatName(game, e.roller)}'s roll.`,
		illuminatiScored: (e, game, name) =>
			typeof e.vp === 'number'
				? `${name}'s Illuminati score ${e.vp} VP for the dice on their mat.`
				: `${name}'s Illuminati score the dice on their mat.`,
		weefolkScored: (e, game, name) =>
			typeof e.vp === 'number'
				? `${name}'s Weefolk score ${e.vp} VP in their hosts' cities.`
				: `${name}'s Weefolk score in their hosts' cities.`,
		genieTokenDrawn: (e, game, name) =>
			`${name}'s Genies drew ${seatName(game, e.opponent)}'s token.`,
		wishGranted: (e, game, name) => `${name}'s Genies granted a wish.`,
		celestialsLanded: (e, game, name) =>
			`${name}'s floating capital rests on ${hexName(e.hex)}.`,
		celestialsMoved: (e, game, name) =>
			`${name}'s floating capital drifted to ${hexName(e.hex)}.`,
		celestialsScored: (e, game, name) =>
			typeof e.vp === 'number'
				? `${name}'s Celestials score ${e.vp} VP for their landmarks.`
				: `${name}'s Celestials score their landmarks.`,
		faefolkMoved: (e, game, name) =>
			isCount(e.spot)
				? `${name}'s Faefolk token moved ${isCount(e.by) ? `${e.by} spots ` : ''}to spot ${e.spot}.`
				: `${name}'s Faefolk token moved.`,
		buildingSetAside: (e, game, name) =>
			`${name} set ${typeof e.building === 'string' ? `a ${buildingName(e.building)}` : 'a building'} aside.`,
		buildingSlid: (e, game, name) =>
			`${name} slid ${typeof e.building === 'string' ? `their leftmost ${buildingName(e.building)}` : 'a building'} 1 space left.`,
		rowFlushed: (e, game, name) =>
			`${name} slid ${typeof e.building === 'string' ? `their ${object('building', e.building, pluralOf(plainBuildingName(e.building)))}` : 'a track'} flush left.`,
		artificersScored: (e, game, name) =>
			`${name} scored their income buildings with the Artificers.`,
		// The Elder Ones and the Merfolk (#40).
		playingOn: (e, game, name) =>
			`${name} plays on after their last income turn.`,
		cardSubmerged: (e, game, name) =>
			`${name}'s ${object('civ', 'merfolk', 'Merfolk')} submerged a tapestry card.`,
		merfolkSurfaced: (e, game, name) =>
			isCount(e.count)
				? `${name}'s ${object('civ', 'merfolk', 'Merfolk')} brought ${e.count === 1 ? '1 card' : `${e.count} cards`} back to their hand.`
				: `${name}'s ${object('civ', 'merfolk', 'Merfolk')} brought their cards back to their hand.`,
		merfolkPlayed: (e, game, name) =>
			`${name}'s ${object('civ', 'merfolk', 'Merfolk')} played ${tapestryName(e.card)} on era 4.`,
		conquerDiceRolledTwice: (e, game, name) => {
			// National Parks rolls one die (#40).
			if (!Array.isArray(e.blacks)) {
				return `${name} rolled the red conquer die twice.`;
			}
			return Array.isArray(e.reds)
				? `${name} rolled each conquer die twice.`
				: `${name} rolled the black conquer die twice.`;
		},
		tileFlipped: (e, game, name) =>
			`${name} flipped ${isCount(e.tile) ? `space tile ${tileName('space', e.tile, String(e.tile))}` : 'a space tile'}: ${e.up ? 'face up' : 'face down'}.`,
		werefolkDiscarded: (e, game, name) =>
			`${name} discarded ${isCount(e.tile) ? `space tile ${tileName('space', e.tile, String(e.tile))}` : 'a space tile'} from their Werefolk mat.`,
		charmResponse: (e, game, name) =>
			`${name} discarded ${tapestryName(e.card)}: ${seatName(game, e.attacker)}'s outpost topples.`,
		councilRevealed: (e, game, name) =>
			`${name} revealed ${tapestryName(e.card)} to the High Council.`,
		charmsRevealed: (e, game, name) => {
			const cards = strings(e.cards).map(tapestryName);
			return cards.length > 0
				? `${name}'s opponents revealed ${joinList(cards)}.`
				: `${name}'s opponents had no card with a charm.`;
		},
		cardGiven: (e, game, name) =>
			`${name} gave ${tapestryName(e.card)} to ${seatName(game, e.to)}.`,
		capitalTokenPlaced: (e, game, name) =>
			e.owner === e.player
				? `${name} put a token in their capital city.`
				: `${name} put a token in ${seatName(game, e.owner)}'s capital city.`,
		noPlot: (e, game, name) => `${name} had no open plot for a token.`,
		omenGuessed: (e, game, name) =>
			`${name} guessed ${trackName(e.track)} for ${tapestryName('good-omens')}.`,
		omenCome: (e, game, name) =>
			`${name}'s ${tapestryName('good-omens')} came true: ${trackName(e.track)}.`,
		noDoppelganger: (e, game, name) =>
			`${name} found no opponent's token to stand beside.`,
		tokenCopied: (e, game, name) =>
			`${name} put a second token on ${spaceName(e.track, e.space)}.`,
		tapestryRevealed: (e, game, name) => {
			const cards = strings(e.cards).map(tapestryName);
			if (cards.length === 0) {
				return `${name} revealed no tapestry card.`;
			}
			// Soothsaying names the ones it discarded; the charmed ones go to opponents (#40).
			if (Array.isArray(e.discarded)) {
				const discarded = strings(e.discarded).map(tapestryName);
				return discarded.length > 0
					? `${name} revealed ${joinList(cards)}, and discarded ${joinList(discarded)}.`
					: `${name} revealed ${joinList(cards)}.`;
			}
			return `${name} revealed ${joinList(cards)} and discarded them.`;
		},
		savannaIncome: (e, game, name) =>
			isCount(e.districts)
				? `${name}'s Savanna pays ${countWords(e.districts, 'resource', 'resources')} for its filled districts.`
				: `${name}'s Savanna pays resources for its filled districts.`,
		reedsScored: (e, game, name) => {
			if (typeof e.vp !== 'number') {
				return `${name}'s Quagmire scores its landmarks on and off the reeds.`;
			}
			return e.vp === 0
				? `${name}'s Quagmire scores nothing for its landmarks.`
				: `${name}'s Quagmire scores ${e.vp} VP for its landmarks on and off the reeds.`;
		},
		itemReserved: (e, game, name) =>
			`${name} reserved ${reservedItemWords(e.item)} on their income mat's overlay.`,
		reservedUsed: (e, game, name) =>
			`${name} used their reserved ${reservedItemWords(e.item).replace(/^an? /, '')}.`,
		outpostLifted: (e, game, name) =>
			`${name} took their outpost off ${hexName(e.hex)}.`,
		noReserve: (e, game, name) => `${name} had nothing to reserve.`,
		charmGained: (e, game, name) =>
			`${name} gained ${tapestryName(e.card)}'s ${e.side === 'right' ? 'right' : 'left'} charm.`,
		techFlipped: (e, game, name) =>
			`${name} flipped ${techName(e.card)}: its single use is spent.`,
		techRecycled: (e, game, name) =>
			`${name} recycled ${techName(e.card)} back to the bottom row.`,
		techUpgraded(e, game, name) {
			const card = techName(e.card);
			if (e.to === 'middle' || e.to === 'top') {
				return `${name} upgraded ${card} to the ${e.to} row.`;
			}
			return `${name} upgraded ${card}.`;
		},
		techDisplayRefreshed(e) {
			const cards = strings(e.faceUp).map(techName);
			return cards.length > 0
				? `The face-up tech cards were replaced with ${joinList(cards)}.`
				: 'The face-up tech cards were cleared.';
		},
		noInvent: (e, game, name) => `${name} had no tech card to invent.`,
		// A&A's masterpieces (#35): a card from the deck is face up once held, so its name is public.
		masterpieceCreated(e, game, name) {
			const card = masterpieceName(e.card);
			return e.from === 'deck'
				? `${name} created ${card} from the deck.`
				: `${name} created ${card}.`;
		},
		masterpiecesRefreshed(e, game, name) {
			const cards = strings(e.faceUp).map(masterpieceName);
			return cards.length > 0
				? `${name} refreshed the masterpieces: ${joinList(cards)} turned up.`
				: `${name} cleared the face-up masterpieces.`;
		},
		noMasterpiece: (e, game, name) =>
			`${name} had no masterpiece to create.`,
		// Its benefit follows as its own lines; another seat's card names its owner (Streaming Implants).
		masterpieceFired(e, game, name) {
			const card = masterpieceName(e.card);
			return isCount(e.owner) && e.owner !== e.player
				? `${name} gained the benefit of ${seatName(game, e.owner)}’s ${card}.`
				: `${name} gained the benefit of ${card}.`;
		},
		masterpieceFlipped: (e, game, name) =>
			`${name} turned ${masterpieceName(e.card)} face down: it is used.`,
		noBroadcast: (e, game, name) =>
			`${name} had no masterpiece to broadcast.`,
		inspired: (e, game, name) =>
			typeof e.row === 'string'
				? `${name} placed an inspiration tile on the ${object('building', e.row, pluralOf(plainBuildingName(e.row)))} row.`
				: `${name} placed an inspiration tile.`,
		noInspire: (e, game, name) =>
			`${name} had no inspiration tile left to place.`,
		noUpgrade: (e, game, name) => `${name} had no tech card to upgrade.`,
		// Assembly Line, Electronics and Nanotechnology (#144): the card's benefit follows as its own lines.
		techBenefitUsed(e, game, name) {
			const card = techName(e.card);
			if (e.icon === 'square') {
				return `${name} took the square benefit of ${card}, which stays in the top row.`;
			}
			if (e.icon === 'circle') {
				return `${name} took the circle benefit of ${card}, which stays in the middle row.`;
			}
			return `${name} took the benefit of ${card}.`;
		},
		noTechBenefit: (e, game, name) =>
			`${name} had no tech card to take a benefit from.`,

		// Civilizations.
		civAbilityUsed: (e, game, name) =>
			`${name} used the ability of ${civWords(e.civ)}.`,
		civGained: (e, game, name) => `${name} gained ${civWords(e.civ)}.`,
		civDiscarded: (e, game, name) =>
			`${name} discarded ${civWords(e.civ)}.`,
		civsDrawn(e, game, name) {
			const civs = strings(
				isRecord(e.secret) ? e.secret.civs : undefined
			);
			if (civs.length > 0) {
				return `${name} drew ${joinList(civs.map(civWords))}.`;
			}
			return isCount(e.count) && e.count > 0
				? `${name} drew ${countWords(e.count, 'civilization', 'civilizations')}.`
				: `${name} drew civilizations.`;
		},
		noCivLeft: (e, game, name) =>
			`${name} found no civilization left to gain.`,
		tokenPlaced(e, game, name) {
			const civ = civilizationName(e.civ);
			const token = `${name} placed ${article(civ)} ${civ} token on`;
			// The Infiltrators' token names whose capital-city territory it is on (#33).
			return isCount(e.capital)
				? `${token} ${seatName(game, e.capital)}'s capital-city territory, ${hexName(e.hex)}.`
				: `${token} ${hexName(e.hex)}.`;
		},
		alchemistsRolled: (e, game, name) =>
			`${name}'s ${object('civ', 'alchemists', 'Alchemists')} rolled ${trackName(e.track)}.`,
		alchemistsBust: (e, game, name) =>
			`${name}'s ${object('civ', 'alchemists', 'Alchemists')} rolled a track twice and went bust.`,
		treasureRolled(e, game, name) {
			const [first, second] = Array.isArray(e.faces) ? e.faces : [];
			/** @param {readonly any[]} faces @param {unknown} face */
			const on = (faces, face) =>
				isCount(face) ? faces[face] : undefined;
			const who = `${name}'s Treasure Hunters rolled`;
			switch (e.die) {
				case 'black':
					return `${who} the black conquer die twice: ${faceWords(on(BLACK_DIE, first))} and ${faceWords(on(BLACK_DIE, second))}.`;
				case 'red':
					return `${who} the red conquer die twice: ${faceWords(on(RED_DIE, first))} and ${faceWords(on(RED_DIE, second))}.`;
				case 'science': {
					// The d20 with the arts track (#35); its faces aren't the d12's.
					const faces =
						e.scienceDie === 'd20' ? SCIENCE_D20 : SCIENCE_DIE;
					return `${who} the science die twice: ${trackName(on(faces, first))} and ${trackName(on(faces, second))}.`;
				}
				case 'conquer':
					return `${who} the conquer dice: red ${faceWords(on(RED_DIE, first))}, black ${faceWords(on(BLACK_DIE, second))}.`;
				default:
					return `${who} the dice for a treasure.`;
			}
		},
		tinkerersUsed: (e, game, name) =>
			Object.hasOwn(TINKERERS_OPTION_NAMES, e.option)
				? `${name} put a Tinkerers token on option ${e.option}, ${TINKERERS_OPTION_NAMES[e.option]}.`
				: `${name} put a Tinkerers token on an option.`,
		// The Spies' options and their look at a neighbour's hand, whose cards stay the Spies' secret (#33).
		spiesUsed(e, game, name) {
			const took = spiesTook(e, seatName(game, e.from));
			return took
				? `${name} put a Spies token on option ${e.option} and ${took}.`
				: `${name} put a Spies token on an option.`;
		},
		handSeen(e, game, name) {
			const cards = strings(
				isRecord(e.secret) ? e.secret.cards : undefined
			);
			const hand = `${name} looked at ${seatName(game, e.from)}'s hand`;
			return cards.length > 0
				? `${hand}: ${joinList(cards.map(tapestryWords))}.`
				: `${hand}.`;
		},
		// The Utilitarians' tokens, which switch on a landmark's ability (#33).
		utilitariansToken: (e, game, name) =>
			typeof e.from === 'string'
				? `${name} moved a Utilitarians token from ${landmarkWords(e.from)} to ${landmarkWords(e.landmark)}.`
				: `${name} put a Utilitarians token beside ${landmarkWords(e.landmark)}.`,
		heraldsCopied: (e, game, name) =>
			`${name} used a ${object('civ', 'heralds', 'Heralds')} token to copy ${whose(game, e.owner, e.player)} ${tapestryName(e.card)}.`,
		historiansGave: (e, game, name) =>
			`${name} gave ${seatName(game, e.to)} a Historians token.`,
		inventorsMarked: (e, game, name) =>
			`${name} put an ${object('civ', 'inventors', 'Inventors')} token on ${whose(game, e.owner, e.player)} ${techName(e.card)}.`,
		inventorsTook: (e, game, name) =>
			`${name} took ${techName(e.card)} from ${seatName(game, e.from)} with the ${object('civ', 'inventors', 'Inventors')}.`,
		merrymakersMoved: (e, game, name) =>
			isCount(e.column)
				? `${name} moved up Merrymakers column ${e.column + 1}.`
				: `${name} moved up a Merrymakers column.`,
		entertainersMoved(e, game, name) {
			const match =
				typeof e.space === 'string' && /^c(\d+)r(\d+)$/.exec(e.space);
			return match
				? `${name} moved the ${object('civ', 'entertainers', 'Entertainers')} token to column ${match[1]}, row ${match[2]}.`
				: `${name} moved the ${object('civ', 'entertainers', 'Entertainers')} token.`;
		},
		militantsCovered: (e, game, name) =>
			e.row === 'top' || e.row === 'bottom'
				? `${name} put an outpost on the ${object('civ', 'militants', 'Militants')}' ${e.row} row.`
				: `${name} put an outpost on the ${object('civ', 'militants', 'Militants')} mat.`,
		militantsUncovered: (e, game, name) =>
			e.row === 'top' || e.row === 'bottom'
				? `${name} took an outpost from the ${object('civ', 'militants', 'Militants')}' ${e.row} row.`
				: `${name} took an outpost from the ${object('civ', 'militants', 'Militants')} mat.`,
		cubePlaced: (e, game, name) =>
			`${name} put an ${object('civ', 'architects', 'Architects')} cube in their capital.`,
		prophecyMade(e, game, name) {
			const [one, many] = prophecyNouns(e.category);
			return isCount(e.value)
				? `${name} predicted ${countWords(e.value, one, many)}.`
				: `${name} made a prophecy.`;
		},
		prophecyReached(e, game, name) {
			const [, many] = prophecyNouns(e.category);
			return `${name} reached their prophecy of ${many}.`;
		},
	};
}

const WORDS = eventWords();

/**
 * Words for one event, or null for bookkeeping the log leaves out, and for an event of a type it doesn't know.
 * An event's `secret` is named only when present, which view() allows in its own player's view alone, and in the view
 * of a seat that shares it (view.js's SHARED_SECRETS: the neighbour an Advisors' card goes to, #33).
 * @param {LogEvent | null | undefined} event - An event as the viewer's view gives it
 * @param {Game | null} [game] - The viewer's view, for the seats' names
 * @returns {string | null}
 */
export function eventText(event, game) {
	return renderEvent(event, game, WORDS);
}

/** @param {LogEvent | null | undefined} event @param {Game | null | undefined} game @param {Record<string, Words>} words */
function renderEvent(event, game, words) {
	if (!isRecord(event) || typeof event.type !== 'string') {
		return null;
	}
	if (SILENT.has(event.type) || !Object.hasOwn(words, event.type)) {
		return null;
	}
	const table = game ?? undefined;
	// A player's own name keeps the case they typed; "a player" starts its sentence.
	const name = seatName(table, event.player);
	return words[event.type](
		event,
		table,
		isSeat(event.player) ? name : capitalize(name)
	);
}

/**
 * The kind of line an event makes.
 * @param {string} type
 * @returns {LogEntry['kind']}
 */
function kindOf(type) {
	if (type === 'turnStarted') {
		return 'turn';
	}
	if (type === 'incomeTurnStarted') {
		return 'income';
	}
	return NOTICES.includes(type) ? 'notice' : 'line';
}

/**
 * The log: one entry per event that has words, oldest first.
 * @param {readonly LogEvent[]} events - Already filtered by the caller: what an `undone` took back is gone
 * @param {Game | null} [game] - The viewer's view, for the seats' names
 * @returns {LogEntry[]}
 */
export function logEntries(events, game) {
	/** @type {LogEntry[]} */
	const entries = [];
	/** @type {{ label: string, object: LogObject }[]} */
	const refs = [];
	const linkedWords = eventWords((label, object) => {
		refs.push({ label, object });
		return `${label}\uE000${refs.length - 1}\uE001`;
	});
	for (const event of events) {
		const text = eventText(event, game);
		if (text === null) {
			continue;
		}
		refs.length = 0;
		const linked = renderEvent(event, game, linkedWords);
		const parts = splitReferences(linked ?? text, text, refs);
		const type = /** @type {string} */ (event.type);
		entries.push({
			seq: isCount(event.seq) ? event.seq : 0,
			player:
				type !== 'gameEnded' && isSeat(event.player)
					? event.player
					: null,
			kind: kindOf(type),
			text,
			...(parts && { parts }),
		});
	}
	return entries;
}

/**
 * Split only at formatter markers, keeping ordinary event wording and ignoring any marker-like player input.
 * @param {string} marked
 * @param {string} text
 * @param {readonly {label: string, object: LogObject}[]} refs
 * @returns {LogPart[] | undefined}
 */
function splitReferences(marked, text, refs) {
	if (!refs.length || marked.replace(/\uE000\d+\uE001/g, '') !== text) {
		return undefined;
	}
	/** @type {LogPart[]} */
	const parts = [];
	let cursor = 0;
	for (const token of marked.matchAll(/\uE000(\d+)\uE001/g)) {
		const ref = refs[Number(token[1])];
		const end = token.index;
		if (!ref || end - ref.label.length < cursor) {
			return undefined;
		}
		const start = end - ref.label.length;
		if (start > cursor) {
			parts.push({ text: marked.slice(cursor, start) });
		}
		parts.push({ text: marked.slice(start, end), object: ref.object });
		cursor = end + token[0].length;
	}
	if (cursor < marked.length) {
		parts.push({ text: marked.slice(cursor) });
	}
	return parts.some((part) => part.object) ? parts : undefined;
}

/**
 * One turn of the log, and whether it shows folded to one line (#174).
 * @typedef {Object} LogTurn
 * @property {LogEntry | null} head - Its turn divider; null for the lines before the first turn, such as the deal
 * @property {LogEntry[]} lines - Its lines, oldest first
 * @property {LogEntry | null} lead - The line a folded turn shows: its main event
 * @property {boolean} folded - Whether it shows as one line, with "+n more"
 */

/** The sentences of a turn's main event: an advance, a card played, an explore, a conquest, an invention. */
const LEAD_WORDS = / (advanced to|played|explored|conquered|invented) /;

/**
 * The log by turns (#174): every turn but the last `open` folds to its main event, an income turn's start or the first
 * line that advances, plays a card, explores, conquers or invents, else its first line. A turn of one line or none
 * stays open, as there is nothing to fold.
 * @param {readonly LogEntry[]} entries - Oldest first, as logEntries gives them
 * @param {number} [open=2] - How many of the latest turns stay open
 * @returns {LogTurn[]}
 */
export function foldTurns(entries, open = 2) {
	/** @type {{ head: LogEntry | null, lines: LogEntry[] }[]} */
	const turns = [];
	for (const entry of entries) {
		if (entry.kind === 'turn') {
			turns.push({ head: entry, lines: [] });
		} else if (turns.length === 0) {
			turns.push({ head: null, lines: [entry] });
		} else {
			turns[turns.length - 1].lines.push(entry);
		}
	}
	return turns.map((turn, index) => ({
		...turn,
		lead:
			turn.lines.find((line) => line.kind === 'income') ??
			turn.lines.find((line) => LEAD_WORDS.test(line.text)) ??
			turn.lines[0] ??
			null,
		folded: index < turns.length - open && turn.lines.length > 1,
	}));
}
