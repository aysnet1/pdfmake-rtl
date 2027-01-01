import TextBreaker from './TextBreaker.js';
import StyleContextStack from './StyleContextStack.js';
import { containsArabic, getArabicFont } from './rtlUtils.js';
import { splitByDirection } from './bidi.js';
import SVGMeasure from './SVGMeasure.js';
import { isNumber } from './helpers/variableType.js';

const LEADING = /^(\s)+/g;
const TRAILING = /(\s)+$/g;

/**
 * @param {Array} array
 * @returns {Array}
 */
const flattenTextArray = array => {
	function flatten(array) {
		const result = []; // filled in place, because copying it for every item is slow for long texts
		array.forEach(item => {
			let current = Array.isArray(item.text) ? flatten(item.text) : item;
			let more = Array.isArray(current) && current.some(Array.isArray);
			[].concat(more ? flatten(current) : current).forEach(part => result.push(part));
		});
		return result;
	}

	if (!Array.isArray(array)) {
		array = [array];
	}

	// TODO: Styling in nested text (issue: https://github.com/bpampuch/pdfmake/issues/1174)

	array = flatten(array);

	return array;
};


/**
 * Measures SVG which is part of a text: { svg: '<svg ...>', width: 20, height: 10, descent: 3 }
 *
 * The bottom of the image is "descent" points below the baseline of the text. Dimensions with unit "em" are multiplied
 * by the font size.
 *
 * @param {object} item
 */
const measureInlineSVG = item => {
	const svgMeasure = new SVGMeasure();
	const scale = item.unit === 'em' ? item.fontSize : 1;
	const { width: originalWidth, height: originalHeight } = svgMeasure.measureSVG(item.svg);
	const ratio = originalWidth / originalHeight;

	let width = isNumber(item.width) ? item.width * scale : undefined;
	let height = isNumber(item.height) ? item.height * scale : undefined;
	width = width ?? (height !== undefined ? height * ratio : originalWidth);
	height = height ?? (width !== undefined ? width / ratio : originalHeight);
	if (!isNumber(width) || !isNumber(height)) {
		throw new Error('SVG is missing defined width and height.');
	}

	const descent = (isNumber(item.descent) ? item.descent : 0) * scale;
	item._svg = { width: width, height: height, ascent: height - descent, descent: descent };
	item.svg = svgMeasure.writeDimensions(item.svg, { width: width, height: height });
	if (/^[\w#(),.% ]+$/.test(item.color)) {
		item.svg = item.svg.replace(/currentColor/g, item.color);
	}
	item.width = width;
	item.height = height;
	item.naturalHeight = item.font.lineHeight(item.fontSize); // for decorations
	item.leadingCut = item.leadingCut || 0;
	item.trailingCut = 0;
};

/**
 * @param {object} inline
 * @param {number} maxWidth
 */
export const fitInlineSVG = (inline, maxWidth) => {
	const scale = maxWidth / inline._svg.width;
	Object.keys(inline._svg).forEach(key => {
		inline._svg[key] *= scale;
	});
	inline.svg = new SVGMeasure().writeDimensions(inline.svg, { width: inline._svg.width, height: inline._svg.height });
	inline.width = inline._svg.width;
	inline.height = inline._svg.height;
};

/**
 * Text measurement utility
 */
class TextInlines {

	/**
	 * @param {object} pdfDocument object is instance of PDFDocument
	 */
	constructor(pdfDocument) {
		this.pdfDocument = pdfDocument;
	}

	/**
	 * Converts an array of strings (or inline-definition-objects) into a collection
	 * of inlines and calculated minWidth/maxWidth and their min/max widths
	 *
	 * @param {Array|object} textArray an array of inline-definition-objects (or strings)
	 * @param {StyleContextStack} styleContextStack current style stack
	 * @returns {object} collection of inlines, minWidth, maxWidth
	 */
	buildInlines(textArray, styleContextStack) {
		const getTrimmedWidth = item => {
			return Math.max(0, item.width - item.leadingCut - item.trailingCut);
		};

		let minWidth = 0;
		let maxWidth = 0;
		let currentLineWidth;

		let flattenedTextArray = flattenTextArray(textArray);

		const textBreaker = new TextBreaker();
		let brokenText = textBreaker.getBreaks(flattenedTextArray, styleContextStack);

		let measuredText = this.measure(splitByDirection(brokenText, styleContextStack), styleContextStack);

		let joinedWidth = 0; // width of parts of one word with different directions
		measuredText.forEach(inline => {
			minWidth = Math.max(minWidth, joinedWidth + getTrimmedWidth(inline));
			joinedWidth = inline._bidi && inline._bidi.isJoined ? joinedWidth + inline.width : 0;

			if (!currentLineWidth) {
				currentLineWidth = { width: 0, leadingCut: inline.leadingCut, trailingCut: 0 };
			}

			currentLineWidth.width += inline.width;
			currentLineWidth.trailingCut = inline.trailingCut;

			maxWidth = Math.max(maxWidth, getTrimmedWidth(currentLineWidth));

			if (inline.lineEnd) {
				currentLineWidth = null;
			}
		});

		if (StyleContextStack.getStyleProperty({}, styleContextStack, 'noWrap', false)) {
			minWidth = maxWidth;
		}

		return {
			items: measuredText,
			minWidth: minWidth,
			maxWidth: maxWidth
		};
	}

	measure(array, styleContextStack) {
		if (array.length) {
			let leadingIndent = StyleContextStack.getStyleProperty(array[0], styleContextStack, 'leadingIndent', 0);
			if (leadingIndent) {
				array[0].leadingCut = -leadingIndent;
				array[0].leadingIndent = leadingIndent;
			}
		}

		array.forEach(item => {
			// Font resolution priority:
			// 1. Item-level font (set directly on the text node)
			// 2. Style/named-style font (from style stack)
			// 3. defaultStyle font (from document definition)
			// 4. Auto-detect: the Arabic font (Cairo by default) for Arabic script, Roboto for other text
			let font = StyleContextStack.getStyleProperty(item, styleContextStack, 'font', null);
			let bold = StyleContextStack.getStyleProperty(item, styleContextStack, 'bold', false);
			let italics = StyleContextStack.getStyleProperty(item, styleContextStack, 'italics', false);

			if (!font) {
				const isArabic = containsArabic(item._bidi ? item._bidi.sourceText : item.text);
				font = (isArabic && getArabicFont(this.pdfDocument, bold, italics)) || 'Roboto';
			}

			item.font = this.pdfDocument.provideFont(font, bold, italics);

			item.alignment = StyleContextStack.getStyleProperty(item, styleContextStack, 'alignment', null) ||
				(this.isRTL(item, styleContextStack) ? 'right' : 'left');
			item.fontSize = StyleContextStack.getStyleProperty(item, styleContextStack, 'fontSize', 12);
			item.fontFeatures = StyleContextStack.getStyleProperty(item, styleContextStack, 'fontFeatures', null);
			item.characterSpacing = StyleContextStack.getStyleProperty(item, styleContextStack, 'characterSpacing', 0);
			item.color = StyleContextStack.getStyleProperty(item, styleContextStack, 'color', 'black');
			item.decoration = StyleContextStack.getStyleProperty(item, styleContextStack, 'decoration', null);
			item.decorationColor = StyleContextStack.getStyleProperty(item, styleContextStack, 'decorationColor', null);
			item.decorationStyle = StyleContextStack.getStyleProperty(item, styleContextStack, 'decorationStyle', null);
			item.decorationThickness = StyleContextStack.getStyleProperty(item, styleContextStack, 'decorationThickness', null);
			item.background = StyleContextStack.getStyleProperty(item, styleContextStack, 'background', null);
			item.link = StyleContextStack.getStyleProperty(item, styleContextStack, 'link', null);
			item.linkToPage = StyleContextStack.getStyleProperty(item, styleContextStack, 'linkToPage', null);
			item.linkToDestination = StyleContextStack.getStyleProperty(item, styleContextStack, 'linkToDestination', null);
			item.noWrap = StyleContextStack.getStyleProperty(item, styleContextStack, 'noWrap', null);
			item.opacity = StyleContextStack.getStyleProperty(item, styleContextStack, 'opacity', 1);
			item.sup = StyleContextStack.getStyleProperty(item, styleContextStack, 'sup', false);
			item.sub = StyleContextStack.getStyleProperty(item, styleContextStack, 'sub', false);

			if (item.sup || item.sub) {
				// font size reduction taken from here: https://en.wikipedia.org/wiki/Subscript_and_superscript#Desktop_publishing
				item.fontSize *= 0.58;
			}

			if (item.svg) {
				item._fontName = font;
				measureInlineSVG(item);
				return;
			}

			let lineHeight = StyleContextStack.getStyleProperty(item, styleContextStack, 'lineHeight', null);
			let naturalHeight = item.font.lineHeight(item.fontSize);

			item.width = this.widthOfText(item.text, item);

			if (lineHeight !== null && StyleContextStack.getStyleProperty(item, styleContextStack, 'lineHeightMode', 'fontHeight') === 'css') {
				// same as CSS: the line box is `lineHeight * fontSize` high and the height of the
				// font (ascender + descender) is centered in it (half-leading above and below)
				item.height = item.fontSize * lineHeight;
				item.naturalHeight = naturalHeight;
				item.baseline = item.font.ascender / 1000 * item.fontSize + (item.height - naturalHeight) / 2;
			} else {
				item.height = naturalHeight * (lineHeight === null ? 1 : lineHeight);
			}

			if (!item.leadingCut) {
				item.leadingCut = 0;
			}

			let preserveLeadingSpaces = StyleContextStack.getStyleProperty(item, styleContextStack, 'preserveLeadingSpaces', false);
			if (!preserveLeadingSpaces) {
				let leadingSpaces = item.text.match(LEADING);
				if (leadingSpaces) {
					item.leadingCut += this.widthOfText(leadingSpaces[0], item);
				}
			}

			item.trailingCut = 0;

			let preserveTrailingSpaces = StyleContextStack.getStyleProperty(item, styleContextStack, 'preserveTrailingSpaces', false);
			if (!preserveTrailingSpaces) {
				let trailingSpaces = item.text.match(TRAILING);
				if (trailingSpaces) {
					item.trailingCut = this.widthOfText(trailingSpaces[0], item);
				}
			}
		}, this);

		return array;
	}

	/**
	 * Is right the default alignment of the text?
	 *
	 * @param {object} item
	 * @param {StyleContextStack} styleContextStack
	 * @returns {boolean}
	 */
	isRTL(item, styleContextStack) {
		return StyleContextStack.getStyleProperty(item, styleContextStack, 'rtl', null) ??
			(StyleContextStack.getStyleProperty(item, styleContextStack, '_rtl', false) || (!!item._bidi && item._bidi.baseLevel === 1));
	}

	/**
	 * Width of text
	 *
	 * @param {string} text
	 * @param {object} inline
	 * @returns {number}
	 */
	widthOfText(text, inline) {
		let width = inline.font.widthOfString(text, inline.fontSize, inline.fontFeatures);
		if (inline.characterSpacing) {
			// Include spacing after the last character to keep adjacent inlines spaced.
			width += inline.characterSpacing * Array.from(text).length;
		}
		return width;
	}

	/**
	 * Returns size of the specified string (without breaking it) using the current style
	 *
	 * @param {string} text text to be measured
	 * @param {object} styleContextStack current style stack
	 * @returns {object} size of the specified string
	 */
	sizeOfText(text, styleContextStack) {
		//TODO: refactor - extract from measure
		let fontName = StyleContextStack.getStyleProperty({}, styleContextStack, 'font', 'Roboto');
		let fontSize = StyleContextStack.getStyleProperty({}, styleContextStack, 'fontSize', 12);
		let fontFeatures = StyleContextStack.getStyleProperty({}, styleContextStack, 'fontFeatures', null);
		let bold = StyleContextStack.getStyleProperty({}, styleContextStack, 'bold', false);
		let italics = StyleContextStack.getStyleProperty({}, styleContextStack, 'italics', false);
		let lineHeightStyle = StyleContextStack.getStyleProperty({}, styleContextStack, 'lineHeight', null);
		let lineHeight = lineHeightStyle === null ? 1 : lineHeightStyle;
		let characterSpacing = StyleContextStack.getStyleProperty({}, styleContextStack, 'characterSpacing', 0);

		let font = this.pdfDocument.provideFont(fontName, bold, italics);

		let size = {
			width: this.widthOfText(text, { font: font, fontSize: fontSize, characterSpacing: characterSpacing, fontFeatures: fontFeatures }),
			height: font.lineHeight(fontSize) * lineHeight,
			fontSize: fontSize,
			lineHeight: lineHeight,
			ascender: font.ascender / 1000 * fontSize,
			descender: font.descender / 1000 * fontSize
		};

		if (lineHeightStyle !== null && StyleContextStack.getStyleProperty({}, styleContextStack, 'lineHeightMode', 'fontHeight') === 'css') {
			// distance the baseline is moved down by the half-leading (see measure)
			size.baselineOffset = (fontSize * lineHeight - font.lineHeight(fontSize)) / 2;
		}

		return size;
	}

	/**
	 * Returns size of the specified rotated string (without breaking it) using the current style
	 *
	 * @param {string} text text to be measured
	 * @param {number} angle
	 * @param {object} styleContextStack current style stack
	 * @returns {object} size of the specified string
	 */
	sizeOfRotatedText(text, angle, styleContextStack) {
		let angleRad = angle * Math.PI / -180;
		let size = this.sizeOfText(text, styleContextStack);
		return {
			width: Math.abs(size.height * Math.sin(angleRad)) + Math.abs(size.width * Math.cos(angleRad)),
			height: Math.abs(size.width * Math.sin(angleRad)) + Math.abs(size.height * Math.cos(angleRad))
		};
	}
}

export default TextInlines;
