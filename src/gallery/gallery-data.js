// Group and filter the asset catalog for the public gallery without duplicating its entries.
import { ASSETS, EXPANSIONS, GROUPS } from '../lib/art/catalog.js';

import { AUTOMA_CARDS } from '../lib/engine/data/automa-cards.js';
import { automaCardTitle } from '../lib/automa-card-titles.js';
import { CARD_SIZES } from '../lib/cards/card-sizes.js';

/** Natural width of each playable card component. @type {Readonly<Record<string, number>>} */
export const FACE_WIDTH = Object.freeze({
	civ: CARD_SIZES.civilization.width,
	tech: CARD_SIZES.tech.width,
	tapestry: CARD_SIZES.tapestry.width,
	'landmark-card': 319,
	masterpiece: 319,
	'automa-decision': 290,
});

export const CARD_GROUPS = Object.freeze([
	'civ',
	'tapestry',
	'tech',
	'landmark-card',
	'masterpiece',
	'automa-decision',
]);
export const GALLERY_GROUPS = [
	...GROUPS,
	{ id: 'automa-decision', label: 'Automa decision cards' },
];
const entries = [
	...ASSETS,
	...AUTOMA_CARDS.map(({ id }) => ({
		id: 'automa-decision/' + id,
		name: automaCardTitle(id),
		group: 'automa-decision',
		expansion: /** @type {const} */ ('base'),
	})),
];
/** @typedef {typeof entries[number]} GalleryEntry */
export const GALLERY_EXPANSIONS = EXPANSIONS;

/** @param {string} group */
export function groupCount(group) {
	return entries.filter((asset) => asset.group === group).length;
}

/**
 * @param {{group?:string,expansion?:string,query?:string}} filters
 * @returns {GalleryEntry[]}
 */
export function galleryAssets({
	group = 'all',
	expansion = 'all',
	query = '',
} = {}) {
	const needle = query.trim().toLocaleLowerCase();
	return entries.filter(
		(asset) =>
			(group === 'all' ||
				asset.group === group ||
				(group === 'cards' && CARD_GROUPS.includes(asset.group))) &&
			(expansion === 'all' || asset.expansion === expansion) &&
			(!needle ||
				`${asset.name} ${asset.id} ${asset.group}`
					.toLocaleLowerCase()
					.includes(needle))
	);
}
