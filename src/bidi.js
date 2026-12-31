import bidiFactory from './3rd-party/bidi-js/bidi.js';
import StyleContextStack from './StyleContextStack.js';
import { containsRTL, getTextDirection } from './rtlUtils.js';

/*
 * Bidirectional text, see https://www.unicode.org/reports/tr9/
 *
 * 1. splitByDirection() finds the direction of every paragraph and splits its inlines, so that each inline
 *    has only one embedding level. It works on whole paragraphs, before they are broken into lines.
 * 2. reorderLine() puts the inlines of a finished line into visual order.
 */

const bidi = bidiFactory();

const LEFT_TO_RIGHT_ISOLATE = '\u2066';
const RIGHT_TO_LEFT_ISOLATE = '\u2067';
const POP_DIRECTIONAL_ISOLATE = '\u2069';

const ARABIC_DIGIT = '[\u0660-\u0669\u06F0-\u06F9]';

// number written with Arabic digits: from its first to its last digit, separators included
const ARABIC_NUMBER = new RegExp(`${ARABIC_DIGIT}(?:[^\\s\\p{L}]*${ARABIC_DIGIT})?`, 'gu');

// Parts which people read from left to right also inside of Arabic text, but the algorithm would order them from
// right to left, because it knows only separate numbers: +216 20 123 456, 1 250 000, -5, 50%, (5 + 3) × 2 = 16
// Lengths are limited to keep the search fast in any text.
const PHONE_NUMBER = /\+\p{Nd}+(?:[ \u00A0.-]?\(?\p{Nd}+\)?)+/gu;
const GROUPED_NUMBER = /[+\-\u2212]?\p{Nd}{1,3}(?:[ \u00A0\u202F]\p{Nd}{3})+(?:[.,]\p{Nd}+)?(?!\p{Nd})/gu;
const NUMBER_WITH_SIGN = /[+\-\u2212\u00B1$\u20AC\u00A3]\d(?:[\d.,]*\d)?[%\u2030]?/gu;
const NUMBER_WITH_UNIT = /\d(?:[\d.,]{0,30}\d)?[%\u2030$\u20AC\u00A3]/gu;
const OPERAND = '\\({0,9}[+\\-\\u2212\\u221A]?\\({0,9}(?:\\d{1,30}(?:[.,]\\d{1,30}){0,9}%?|[?\u061F\u2026\u25A1]|_{2,30}|\\.{2,30})\\){0,9}[\u00B2\u00B3]?';
const OPERATOR = '\\s{0,9}[+\\-\\u2212\u00B1\u00D7*\u00F7/=<>\u2264\u2265\u2260\u2248^]\\s{0,9}';
const MATH_EXPRESSION = new RegExp(`${OPERAND}(?:${OPERATOR}${OPERAND})+(?![\\p{L}\\p{Nd}])`, 'gu');

const isWhitespace = text => /^\s+$/.test(text);

/**
 * @param {string} text
 * @param {?string} explicitDirection
 * @returns {string} 'rtl' or 'ltr'
 */
const getParagraphDirection = (text, explicitDirection) => {
	if (explicitDirection === 'rtl' || explicitDirection === 'ltr') {
		return explicitDirection;
	}

	const direction = getTextDirection(text);
	if (direction === 'neutral') { // no letters, but maybe Arabic digits
		return containsRTL(text) ? 'rtl' : 'ltr';
	}

	return direction;
};

/**
 * Finds positions where text of one inline must be split
 *
 * @param {string} text
 * @param {Array} levels embedding level of every character
 * @returns {Array} positions in ascending order
 */
const getSplitPositions = (text, levels) => {
	const positions = new Set();

	for (let i = 1; i < text.length; i++) {
		const isWordStart = /\s/.test(text[i - 1]) && !/\s/.test(text[i]); // pdfkit writes words always from left to right
		if (levels[i] !== levels[i - 1] || isWordStart) {
			positions.add(i);
		}
	}

	for (const match of text.matchAll(ARABIC_NUMBER)) { // font engine reverses Arabic digits, see getDrawnText()
		positions.add(match.index);
		positions.add(match.index + match[0].length);
	}

	positions.delete(0);
	positions.delete(text.length);

	return [...positions].sort((a, b) => a - b);
};

/**
 * Brackets around the expression belong to it only in pairs
 *
 * @param {string} text
 * @param {number} begin
 * @param {number} end
 * @returns {Array} new begin and end
 */
const trimUnpairedBrackets = (text, begin, end) => {
	const count = bracket => text.slice(begin, end).split(bracket).length - 1;

	while (text[begin] === '(' && count('(') > count(')')) {
		begin++;
	}
	while (text[end - 1] === ')' && count(')') > count('(')) {
		end--;
	}

	return [begin, end];
};

/**
 * @param {string} text
 * @returns {Array} parts of the text with numbers which are always written from left to right
 */
const findNumericParts = text => {
	const parts = [];
	const isUsed = new Uint8Array(text.length);

	const isAfterLatin = []; // numbers after a Latin letter are already left-to-right
	let isLatin = false;
	for (let i = 0; i < text.length; i++) {
		isAfterLatin.push(isLatin);
		if (/\p{L}/u.test(text[i])) {
			isLatin = !containsRTL(text[i]);
		}
	}

	[MATH_EXPRESSION, PHONE_NUMBER, GROUPED_NUMBER, NUMBER_WITH_SIGN, NUMBER_WITH_UNIT].forEach(pattern => {
		for (const match of text.matchAll(pattern)) {
			// negative lookbehind in regular expressions is not supported by older browsers
			const previous = text.slice(Math.max(0, match.index - 1), match.index);
			if (/[\p{Nd}.,]$/u.test(previous) || (pattern === NUMBER_WITH_SIGN && /[\p{L})%]$/u.test(previous))) {
				continue;
			}

			const [begin, end] = trimUnpairedBrackets(text, match.index, match.index + match[0].length);
			if (!isAfterLatin[begin] && !isUsed.subarray(begin, end).includes(1)) {
				isUsed.fill(1, begin, end);
				parts.push({ begin: begin, end: end, direction: 'ltr' });
			}
		}
	});

	return parts;
};

/**
 * @param {string} text
 * @param {string} direction direction of the paragraph
 * @param {Array} isolates parts of the text which are isolated from the text around
 * @returns {Array} embedding level of every character
 */
const getLevels = (text, direction, isolates) => {
	let isolatedText = '';
	const positions = [];
	const begins = new Map(isolates.map(isolate => [isolate.begin, isolate.direction]));
	const ends = new Set(isolates.map(isolate => isolate.end));

	for (let i = 0; i < text.length; i++) {
		if (ends.has(i)) {
			isolatedText += POP_DIRECTIONAL_ISOLATE;
		}
		if (begins.has(i)) {
			isolatedText += begins.get(i) === 'rtl' ? RIGHT_TO_LEFT_ISOLATE : LEFT_TO_RIGHT_ISOLATE;
		}
		positions.push(isolatedText.length);
		isolatedText += text[i];
	}

	const { levels } = bidi.getEmbeddingLevels(isolatedText, direction);

	return positions.map(position => levels[position]);
};

/**
 * @param {Array} items inlines of one paragraph
 * @param {StyleContextStack} styleContextStack
 * @returns {Array}
 */
const splitParagraph = (items, styleContextStack) => {
	const text = items.map(item => item.text).join('');
	const paragraphDirection = StyleContextStack.getStyleProperty({}, styleContextStack, 'direction', null);
	const direction = getParagraphDirection(text, paragraphDirection);

	// parts of the paragraph with their own direction
	let isolates = [];
	const positions = [];
	let position = 0;
	items.forEach(item => {
		const itemDirection = StyleContextStack.getStyleProperty(item, styleContextStack, 'direction', null);
		const begin = position;
		positions.push(position);
		position += item.text.length;

		if (itemDirection && itemDirection !== paragraphDirection && item.text !== '') {
			const last = isolates[isolates.length - 1];
			if (last && last.end === begin && last.direction === itemDirection) {
				last.end = position;
			} else {
				isolates.push({ begin: begin, end: position, direction: itemDirection });
			}
		}
	});

	if (direction === 'ltr' && !containsRTL(text) && !isolates.some(isolate => isolate.direction === 'rtl')) {
		return items;
	}

	if (!paragraphDirection || getTextDirection(text) !== 'neutral') {
		isolates = isolates.concat(findNumericParts(text).filter(part =>
			!isolates.some(isolate => part.begin < isolate.end && part.end > isolate.begin)
		));
	}

	const levels = getLevels(text, direction, isolates);
	const result = [];

	items.forEach((item, index) => {
		const itemLevels = levels.slice(positions[index], positions[index] + item.text.length);
		const splits = getSplitPositions(item.text, itemLevels);
		const baseLevel = direction === 'rtl' ? 1 : 0;

		[0, ...splits].forEach((begin, i) => {
			const isLast = i === splits.length;
			const inline = Object.assign({}, item, {
				text: item.text.slice(begin, isLast ? undefined : splits[i]),
				_bidi: {
					baseLevel: baseLevel,
					level: itemLevels.length > 0 ? itemLevels[begin] : baseLevel,
					sourceText: item.text
				}
			});
			if (!isLast) {
				inline.noNewLine = true;
				inline._bidi.isJoined = true;
				delete inline.lineEnd;
			}
			result.push(inline);
		});
	});

	return result;
};

/**
 * Splits inlines so that each of them has one direction. Inlines of paragraphs without right-to-left text are not changed.
 *
 * @param {Array} items
 * @param {StyleContextStack} styleContextStack
 * @returns {Array}
 */
export function splitByDirection(items, styleContextStack) {
	const hasDirection = items.some(item =>
		containsRTL(item.text) || StyleContextStack.getStyleProperty(item, styleContextStack, 'direction', null) === 'rtl'
	);
	if (!hasDirection) {
		return items;
	}

	let result = [];
	let paragraph = [];
	items.forEach((item, index) => {
		paragraph.push(item);
		if (item.lineEnd || index === items.length - 1) {
			result = result.concat(splitParagraph(paragraph, styleContextStack));
			paragraph = [];
		}
	});

	return result;
}

/**
 * Font engine lays out text of Arabic script from right to left, digits included, and all other text from left to right
 *
 * @param {object} inline
 * @returns {boolean}
 */
const isReversedByFont = inline => {
	if (!containsRTL(inline.text)) {
		return false;
	}
	if (getTextDirection(inline.text) !== 'neutral') {
		return true;
	}

	// digits and punctuation, it depends on the version of Unicode data in the font engine
	const font = inline.font && inline.font.font;
	return !!font && typeof font.layout === 'function' && font.layout(inline.text).direction === 'rtl';
};

/**
 * Text to pass to the font engine to get the required visual order
 *
 * @param {object} inline
 * @param {number} level
 * @returns {string}
 */
const getDrawnText = (inline, level) => {
	const isRTL = level % 2 === 1;
	let characters = Array.from(inline.text);

	if (isRTL) {
		characters = characters.map(character => bidi.getMirroredCharacter(character) || character);
	}
	if (isRTL !== isReversedByFont(inline)) {
		characters.reverse();
	}

	return characters.join('');
};

/**
 * @param {Array} items objects with level in logical order
 * @returns {Array} items in visual order from left to right (rule L2)
 */
const sortVisually = items => {
	const result = items.slice();
	const levels = items.map(item => item.level);
	const lowestOddLevel = Math.min(...levels.map(level => level | 1));

	for (let level = Math.max(...levels); level >= lowestOddLevel; level--) {
		for (let begin = 0; begin < result.length; begin++) {
			let end = begin;
			while (end < result.length && result[end].level >= level) {
				end++;
			}
			if (end > begin) {
				result.splice(begin, end - begin, ...result.slice(begin, end).reverse());
				begin = end;
			}
		}
	}

	return result;
};

/**
 * Puts inlines of the line into visual order and calculates their positions
 *
 * @param {object} line
 * @param {number} justifiedSpace space to divide between words of the line
 * @param {Function} widthOfText
 */
export function reorderLine(line, justifiedSpace, widthOfText) {
	const { baseLevel } = line.inlines[0]._bidi || { baseLevel: 0 };
	const items = line.inlines.map(inline => ({ inline: inline, level: inline._bidi ? inline._bidi.level : baseLevel }));

	// whitespace at the end of the line has always direction of the paragraph (rule L1)
	let last = items.length - 1;
	while (last > 0 && isWhitespace(items[last].inline.text)) {
		items[last].level = baseLevel;
		last--;
	}
	const [, word, whitespace] = items[last].inline.text.match(/^([^]*?)(\s*)$/);
	if (word && whitespace && items[last].level !== baseLevel) {
		const wordInline = Object.assign({}, items[last].inline, { text: word });
		const whitespaceInline = Object.assign({}, items[last].inline, { text: whitespace });
		whitespaceInline.width = widthOfText(whitespace, whitespaceInline);
		wordInline.width -= whitespaceInline.width;
		items.splice(last, 1, { inline: wordInline, level: items[last].level }, { inline: whitespaceInline, level: baseLevel });
	}

	const spaces = items.filter((item, index) => index < last && /\s$/.test(item.inline.text)).length;
	const additionalSpacing = spaces > 0 ? justifiedSpace / spaces : 0;
	items.forEach((item, index) => {
		item.hasSpacing = index < last && /\s$/.test(item.inline.text);
	});

	let x = baseLevel % 2 === 1 ? -line.trailingCut : -line.leadingCut;
	let justifyShift = 0;
	line.inlines = sortVisually(items).map(({ inline, level, hasSpacing }) => {
		const isRTL = level % 2 === 1;
		if (hasSpacing && isRTL) { // space follows the word, so it is on the left
			justifyShift += additionalSpacing;
		}
		x += justifyShift;

		const result = Object.assign({}, inline, { text: getDrawnText(inline, level), x: x });
		if (justifyShift > 0) {
			result.justifyShift = justifyShift;
		}

		x += inline.width;
		justifyShift = hasSpacing && !isRTL ? additionalSpacing : 0;

		return result;
	});
}

/**
 * Parts of the text in visual order, for texts which are written without lines and inlines.
 * Every part must be written separately, because the font engine finds the direction of each written text again.
 *
 * @param {string} text
 * @param {?object} font
 * @param {?string} direction 'rtl' or 'ltr', direction of the text if it is not defined
 * @returns {Array}
 */
export function getVisualParts(text, font = null, direction = null) {
	const items = splitByDirection([{ text: text }], new StyleContextStack({}, { direction: direction }));
	if (!items[0]._bidi) {
		return [text];
	}

	return sortVisually(items.map(item => ({ item: item, level: item._bidi.level })))
		.map(({ item, level }) => getDrawnText({ text: item.text, font: font }, level));
}
