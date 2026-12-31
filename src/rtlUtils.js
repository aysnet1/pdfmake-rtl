/*
 * Detection of right-to-left content. Order of characters is solved in bidi.js.
 */

// Arabic script (Arabic, Persian, Urdu, ...) with its digits and punctuation
const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u0870-\u08FF\uFB50-\uFDFF\uFE70-\uFEFC]/;

// Arabic script and Hebrew
const RTL = /[\u0590-\u06FF\u0750-\u077F\u0870-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/;

const LETTERS = /\p{L}/gu;

// table or list is right-to-left if at least this part of its cells or items is right-to-left
const RTL_CONTENT_RATIO = 0.3;

/**
 * @param {any} text
 * @returns {boolean}
 */
export function containsArabic(text) {
	return typeof text === 'string' && ARABIC.test(text);
}

/**
 * Name of the font used for Arabic text without its own font, Cairo unless the application chose another one
 *
 * @param {object} pdfDocument
 * @param {boolean} bold
 * @param {boolean} italics
 * @returns {?string} null if the font is not available in this style
 */
export function getArabicFont(pdfDocument, bold = false, italics = false) {
	const name = pdfDocument.arabicFont || 'Cairo';
	return pdfDocument.getFontFile(name, bold, italics) ? name : null;
}

/**
 * @param {any} text
 * @returns {boolean}
 */
export function containsRTL(text) {
	return typeof text === 'string' && RTL.test(text);
}

/**
 * Text is right-to-left if it starts with a right-to-left letter or if most of its letters are right-to-left,
 * so "استعمل pdfmake-rtl" is right-to-left and "The word سلام means peace" is left-to-right
 *
 * @param {any} text
 * @returns {string} 'rtl', 'ltr' or 'neutral' if there are no letters
 */
export function getTextDirection(text) {
	const letters = (typeof text === 'string' && text.match(LETTERS)) || [];
	if (letters.length === 0) {
		return 'neutral';
	}

	const rtlCount = letters.filter(letter => RTL.test(letter)).length;

	return RTL.test(letters[0]) || rtlCount > letters.length / 2 ? 'rtl' : 'ltr';
}

/**
 * Text of the node without its nested structures (stack, columns, table, ...)
 *
 * @param {any} node
 * @returns {string}
 */
function getNodeText(node) {
	if (Array.isArray(node)) {
		return node.map(getNodeText).join('');
	}
	if (node !== null && typeof node === 'object') {
		return getNodeText(node.text);
	}

	return node === undefined || node === null ? '' : String(node);
}

/**
 * @param {Array} body
 * @returns {boolean}
 */
export function isTableRTL(body) {
	const cells = body.flatMap(row => Array.isArray(row) ? row : []);
	const rtlCells = cells.filter(cell => containsRTL(getNodeText(cell)));

	return cells.length > 0 && (rtlCells.length / cells.length) >= RTL_CONTENT_RATIO;
}

/**
 * @param {Array} items
 * @returns {boolean}
 */
export function isListRTL(items) {
	const texts = items.map(getNodeText).filter(text => text !== '');
	const rtlTexts = texts.filter(containsRTL);

	return texts.length > 0 && (rtlTexts.length / texts.length) >= RTL_CONTENT_RATIO;
}

// Arrays which are already reversed. The document definition can be processed more times: when it is used
// for the next document, when header returns the same object for every page or because of pageBreakBefore.
const reversedArrays = new WeakSet();

/**
 * @param {Array} source
 * @param {Array} copy
 * @returns {Array} copy, which is not reversed again if the source is already reversed
 */
export function copyReversedState(source, copy) {
	if (reversedArrays.has(source)) {
		reversedArrays.add(copy);
	}

	return copy;
}

const reverseOnce = (array, reverse) => {
	if (!Array.isArray(array) || reversedArrays.has(array)) {
		return array;
	}

	const result = reverse(array);
	reversedArrays.add(result);

	return result;
};

/**
 * Cell with colSpan stays before its empty placeholders
 *
 * @param {Array} row
 * @returns {Array}
 */
const reverseRow = row => {
	const groups = [];
	for (let i = 0; i < row.length;) {
		const span = (row[i] && row[i].colSpan > 1) ? row[i].colSpan : 1;
		groups.push(row.slice(i, i + span));
		i += span;
	}

	return groups.reverse().flat();
};

/**
 * Reverses columns of the table
 *
 * @param {object} table
 */
export function reverseTableColumns(table) {
	table.body = table.body.map(row => reverseOnce(row, reverseRow));
	table.widths = reverseOnce(table.widths, widths => widths.slice().reverse());
}
