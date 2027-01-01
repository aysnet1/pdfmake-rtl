import { mathjax } from '@mathjax/src/js/mathjax.js';
import { TeX } from '@mathjax/src/js/input/tex.js';
import { SVG } from '@mathjax/src/js/output/svg.js';
import { liteAdaptor } from '@mathjax/src/js/adaptors/liteAdaptor.js';
import { RegisterHTMLHandler } from '@mathjax/src/js/handlers/html.js';
import { MathJaxTexFont } from '@mathjax/mathjax-tex-font/js/svg.js';
import '@mathjax/src/js/input/tex/base/BaseConfiguration.js';
import '@mathjax/src/js/input/tex/ams/AmsConfiguration.js';
import '@mathjax/src/js/input/tex/boldsymbol/BoldsymbolConfiguration.js';
import '@mathjax/src/js/input/tex/cancel/CancelConfiguration.js';
import '@mathjax/src/js/input/tex/color/ColorConfiguration.js';
import { MhchemReplacements } from '@mathjax/src/js/input/tex/mhchem/MhchemConfiguration.js';
import { getVisualParts } from '../../bidi.js';
import { isString } from '../../helpers/variableType.js';
import { containsRTL } from '../../rtlUtils.js';

/*
 * LaTeX formulas as SVG, created by MathJax. Formulas often come from users, so packages which define macros (they would
 * stay for the next documents), create links or load other packages are not included.
 */

const PACKAGES = ['base', 'ams', 'boldsymbol', 'cancel', 'color', 'mhchem'];
const MAX_LENGTH = 5000;
const UNITS_PER_EM = 1000;

const ARABIC_TEXT = /[\u0621-\u065F\u066E-\u06D3\u06FA-\u06FF][\u0621-\u065F\u066E-\u06D3\u06FA-\u06FF]+(?:\s+[\u0621-\u065F\u066E-\u06D3\u06FA-\u06FF]+)*/g;

MhchemReplacements.clear(); // arrows of an additional font, without it the usual arrows are used

let currentTools = null; // functions of the document which is created now, the conversion is synchronous

const boldTexts = new Set();

const measureWord = (text, isBold, font = undefined) => currentTools.measureText(text, font ? { bold: isBold, font: font } : { bold: isBold });

/**
 * MathJax has no Arabic letters, so texts are written with fonts of the document
 */
class PdfSVG extends SVG {
	measureText(text, variant, font = []) {
		// unknownText() draws the same text later, but it does not get the font
		boldTexts[font[2] || /bold/.test(variant) ? 'add' : 'delete'](text);
		const width = getVisualParts(text).reduce((sum, part) => sum + measureWord(part, boldTexts.has(text)).width, 0);

		return { w: width, h: 0.75, d: 0.2 };
	}

	/**
	 * Every part of the text is placed separately, because svg-to-pdfkit writes words always from left to right
	 *
	 * @param {string} text
	 * @returns {object}
	 */
	unknownText(text) {
		const isBold = boldTexts.has(text);
		let x = 0;
		const nodes = getVisualParts(text).map(part => {
			const { font, width } = measureWord(part, isBold);
			// SVG has no spaces at the ends of a text, letters of right-to-left text are drawn in opposite order
			const [, begin, word, end] = part.match(/^(\s*)([^]*?)(\s*)$/);
			const spaceOnLeft = containsRTL(part) ? end : begin;
			const attributes = {
				x: Math.round((x + (spaceOnLeft ? measureWord(spaceOnLeft, isBold, font).width : 0)) * UNITS_PER_EM),
				'font-size': UNITS_PER_EM,
				'font-family': font
			};
			if (isBold) {
				attributes['font-weight'] = 'bold';
			}
			x += width;

			return this.svg('text', attributes, [this.text(word)]);
		});

		return this.svg('g', { transform: 'scale(1,-1)' }, nodes);
	}
}

const createDocument = () => {
	const adaptor = liteAdaptor();
	RegisterHTMLHandler(adaptor);
	const document = mathjax.document('', {
		InputJax: new TeX({
			packages: PACKAGES,
			maxBuffer: MAX_LENGTH,
			formatError: (_, error) => {
				throw error;
			}
		}),
		OutputJax: new PdfSVG({ fontData: MathJaxTexFont, fontCache: 'none', mtextFont: 'text', linebreaks: { inline: false } })
	});

	return (source, isDisplay) => {
		const container = document.convert(source, { display: isDisplay });

		return adaptor.innerHTML(container);
	};
};

let convertToSVG = null;

/**
 * Arabic words outside of \text{...} would be separate letters from left to right
 *
 * @param {string} source
 * @returns {string}
 */
const wrapArabicWords = source => source.split(/(\\(?:text[a-z]*|mbox)\s*\{[^{}]*\})/)
	.map((part, index) => index % 2 === 1 ? part : part.replace(ARABIC_TEXT, '\\text{$&}'))
	.join('');

/**
 * Removes copies of the source, which make SVG two times longer, and escapes values which come from the source, such as colors
 *
 * @param {string} svg
 * @returns {string}
 */
const cleanAttributes = svg => svg
	.replace(/ (?:data-[a-z-]+|role|focusable)="[^"]*"/g, '')
	.replace(/="([^"]*)"/g, (_, value) => `="${value.replace(/</g, '&lt;').replace(/>/g, '&gt;')}"`);

/**
 * @param {string} source
 * @param {boolean} isDisplay
 * @returns {object} SVG in text, with dimensions relative to the font size
 */
const createFormula = (source, isDisplay) => {
	convertToSVG = convertToSVG || createDocument();
	const svg = cleanAttributes(convertToSVG(wrapArabicWords(source), isDisplay));
	const [, y, width, height] = svg.match(/viewBox="[-\d.]+ ([-\d.]+) ([-\d.]+) ([-\d.]+)"/).map(Number);

	return {
		svg: svg,
		width: Math.max(width, 1) / UNITS_PER_EM,
		height: Math.max(height, 1) / UNITS_PER_EM,
		descent: (y + height) / UNITS_PER_EM,
		unit: 'em'
	};
};

/**
 * Creates the extension with content type { latex: '\\frac{1}{2}' }, which can be a paragraph or a part of a text
 *
 * @returns {object}
 */
export default function latex() {
	return {
		contentTypes: {
			latex: (value, { display, ...properties }, tools) => {
				if (!isString(value)) {
					throw new Error("Content 'latex' has an invalid type. String expected.");
				}

				let node;
				currentTools = tools;
				try {
					if (value.length > MAX_LENGTH) {
						throw new Error('Formula is too long');
					}
					node = createFormula(String(value), display ?? !tools.isInline);
				} catch {
					node = { text: String(value), color: '#c62828', direction: 'ltr' }; // like in other editors, so the author sees where the mistake is
				} finally {
					currentTools = null;
					boldTexts.clear();
				}

				return tools.isInline ? { ...properties, ...node } : { alignment: 'center', ...properties, text: [node] };
			}
		}
	};
}
