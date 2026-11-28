import { ASSETS } from '../art/catalog.js';
import { TRACKS } from '../engine/data/tracks.js';
import { INCOME_MAT } from '../engine/data/income-mat.js';

const groups = new Set([
	'civ',
	'tapestry',
	'tech',
	'landmark',
	'landmark-card',
	'masterpiece',
]);
const names = new Set([
	'Maker of Fire',
	...ASSETS.filter((a) => groups.has(a.group)).map((a) => a.name),
	...Object.values(TRACKS)
		.flat()
		.filter((s) => s.space > 0)
		.map((s) => s.name),
	...Object.values(INCOME_MAT)
		.flat()
		.map((s) => s.name),
]);
const tracks = new Set(Object.keys(TRACKS));
const alternatives = [...names, ...tracks]
	.sort((a, b) => b.length - a.length)
	.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const pattern = new RegExp(
	'(?<![\\w-])(?:' + alternatives.join('|') + ')(?![\\w-])',
	'gi'
);

/** Split English rule copy at catalog names, retaining the original punctuation and wording.
 * @param {string} text
 * @returns {{text:string,named?:boolean,track?:string}[]}
 */
export function cardTextParts(text) {
	const parts = [];
	let start = 0;
	for (const match of text.matchAll(pattern)) {
		const name = match[0],
			lower = name.toLowerCase(),
			track = tracks.has(lower);
		if (!track && !names.has(name)) continue;
		if (
			track &&
			/^(?: die| dice| cards?\b)/i.test(
				text.slice(match.index + name.length)
			) &&
			name === lower
		)
			continue;
		if (match.index > start)
			parts.push({ text: text.slice(start, match.index) });
		parts.push({
			text: name,
			named: true,
			track: track ? lower : undefined,
		});
		start = match.index + name.length;
	}
	if (start < text.length) parts.push({ text: text.slice(start) });
	return parts;
}
