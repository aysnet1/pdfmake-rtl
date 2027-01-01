import { getTextDirection } from '../../rtlUtils.js';
import { BLOCKS } from './tree.js';
import { getBackground, getTextStyle, parseBorder, parseColor, parseDeclarations, parseLength } from './css.js';
import { readImage } from './images.js';
import { getRowGroups, readTable } from './table.js';
import getDefaultStyles from './styles.js';

/*
 * Converts the tree of HTML elements to nodes of pdfmake.
 *
 * Nodes are built only from the values known here: nothing from HTML is copied to a property which pdfmake uses to read
 * files or URLs. Keep it that way, HTML often comes from users of the application.
 */

const INLINE_STYLES = {
	b: 'strong', strong: 'strong', i: 'em', em: 'em', cite: 'em', dfn: 'em', var: 'em', mark: 'mark', small: 'small', a: 'a',
	code: 'code', kbd: 'code', samp: 'code', tt: 'code'
};
const INLINE_PROPERTIES = {
	u: { decoration: 'underline' }, ins: { decoration: 'underline' }, s: { decoration: 'lineThrough' },
	del: { decoration: 'lineThrough' }, strike: { decoration: 'lineThrough' }, sup: { sup: true }, sub: { sub: true }
};
const LIST_TYPES = {
	a: 'lower-alpha', A: 'upper-alpha', i: 'lower-roman', I: 'upper-roman', 1: 'decimal', disc: 'disc', circle: 'circle', square: 'square',
	none: 'none', decimal: 'decimal', 'lower-alpha': 'lower-alpha', 'lower-latin': 'lower-alpha', 'upper-alpha': 'upper-alpha',
	'upper-latin': 'upper-alpha', 'lower-roman': 'lower-roman', 'upper-roman': 'upper-roman',
	'arabic-alpha': 'arabic-alpha', 'arabic-abjad': 'arabic-abjad'
};

/**
 * Position of a table on the page: attribute "align", or margins with "auto" which center it
 *
 * @param {object} table
 * @param {object} css
 * @returns {?string}
 */
const getTableAlignment = (table, css) => {
	const align = (table.attributes.align || '').trim().toLowerCase();
	const margins = (css.margin || '').trim().split(/\s+/);
	const isCentered = (margins[1] || margins[0]) === 'auto' && (margins[3] || margins[1] || margins[0]) === 'auto';
	if (isCentered || (css['margin-left'] === 'auto' && css['margin-right'] === 'auto')) {
		return 'center';
	}

	return ['left', 'center', 'right'].includes(align) ? align : null;
};

const SAFE_LINK = /^(?:https?:\/\/|mailto:|tel:)/i;
const LONG_WORD = /([!-~]{25,})/;
const MATH_IN_HTML = /\\\(([\s\S]{1,2000}?)\\\)|\\\[([\s\S]{1,2000}?)\\\]|\$\$([\s\S]{1,2000}?)\$\$/g;

const CHECKBOX = isChecked => '<svg width="1" height="1" viewBox="0 0 20 20"><rect x="2" y="2" width="16" height="16" rx="3" fill="none" stroke="#607d8b" stroke-width="1.6"/>' +
	`${isChecked ? '<path d="M5.5 10.5 L9 14 L15 6.5" fill="none" stroke="#2e7d32" stroke-width="2.4"/>' : ''}</svg>`;

const decodeId = id => {
	try {
		return decodeURIComponent(id);
	} catch {
		return id;
	}
};

const isElement = (node, name) => node.name === name;
const textOf = node => node.text !== undefined ? node.text : node.children.map(textOf).join('');
const pick = ({ margin, fillColor, borderColor, stripeColor, ...textStyle }) => textStyle; // eslint-disable-line no-unused-vars

class Converter {
	/**
	 * @param {object} options
	 * @param {object} tools functions and values of the library
	 */
	constructor(options, tools) {
		this.options = options;
		this.tools = tools;
		this.hasMath = !!tools.contentTypes.latex;

		this.requiredRTL = options.rtl ?? tools.defaultStyle.rtl; // of the node or of the document
		this.fontSize = options.fontSize || tools.defaultStyle.fontSize || 12;
		this.styles = getDefaultStyles(this.fontSize, parseColor(options.color) || '#1f4e79');
		Object.keys(options.styles || {}).forEach(name => {
			this.styles[name] = { ...this.styles[name], ...options.styles[name] };
		});

		this.ids = new Map(); // id in HTML and id in PDF
		this.links = []; // texts with a link to an id
		this.pendingIds = []; // ids of elements whose text is not created yet
		this.tableDepth = 0;
	}

	/**
	 * @param {object} root
	 * @returns {Array} nodes of pdfmake
	 */
	convert(root) {
		this.isRTL = this.requiredRTL ?? getTextDirection(textOf(root)) === 'rtl';
		this.linkedIds = new Set();
		const findLinks = element => element.children.forEach(child => {
			if (child.children) {
				const href = isElement(child, 'a') && (child.attributes.href || '').trim();
				if (href && href.startsWith('#')) {
					this.linkedIds.add(decodeId(href.slice(1)));
				}
				findLinks(child);
			}
		});
		findLinks(root);

		const nodes = this.blocks(root, { fontSize: this.options.fontSize }, {});

		this.links.forEach(({ node, target }) => {
			if (this.ids.has(target)) {
				node.linkToDestination = this.ids.get(target);
			} else { // nothing to go to
				delete node.decoration;
				delete node.color;
			}
		});

		return nodes;
	}

	/**
	 * @param {object} element
	 * @param {object} style style of the text
	 * @returns {object} css declarations, fontSize included
	 */
	css(element, style) {
		const css = parseDeclarations(element.attributes.style);
		css.fontSize = style.fontSize || this.fontSize;

		return css;
	}

	textStyle(css) {
		return getTextStyle(css, css.fontSize);
	}

	/**
	 * @param {object} element
	 * @param {object} css
	 * @param {boolean} isRTL direction of the parent
	 * @returns {?string}
	 */
	alignment(element, css, isRTL) {
		// attribute 'align' of a table is about its position on the page, not about its text
		const value = (css['text-align'] || (element.name !== 'table' && element.attributes.align) || '').trim().toLowerCase();
		if (value === 'start' || value === 'end') {
			return (value === 'start') === isRTL ? 'right' : 'left';
		}

		return ['left', 'right', 'center', 'justify'].includes(value) ? value : null;
	}

	/**
	 * @param {object} element
	 * @returns {?string} 'rtl' or 'ltr' if it is written in HTML
	 */
	direction(element) {
		const direction = (element.attributes.dir || '').toLowerCase();

		return direction === 'rtl' || direction === 'ltr' ? direction : null;
	}

	/**
	 * Direction of a table or a list
	 *
	 * @param {object} element
	 * @param {object} context
	 * @returns {boolean}
	 */
	isElementRTL(element, context) {
		const explicit = this.direction(element) || context.direction;
		if (explicit) {
			return explicit === 'rtl';
		}
		if (typeof this.requiredRTL === 'boolean') {
			return this.requiredRTL;
		}
		const direction = getTextDirection(textOf(element));

		return direction === 'neutral' ? this.isRTL : direction === 'rtl';
	}

	/**
	 * @param {object} element
	 */
	rememberId(element) {
		const id = element.attributes.id || (isElement(element, 'a') && element.attributes.name);
		if (id && this.linkedIds.has(id) && !this.ids.has(id)) {
			this.pendingIds.push(id);
		}
	}

	/**
	 * Children of the element as a list of blocks. Texts and inline elements between blocks are paragraphs.
	 *
	 * @param {object} element
	 * @param {object} style style of the text
	 * @param {object} context direction and alignment from the parents, name of the style for paragraphs
	 * @returns {Array}
	 */
	blocks(element, style, context) {
		const nodes = [];
		let inline = [];

		const flush = () => {
			const paragraph = this.paragraph(inline, style, context);
			if (paragraph) {
				nodes.push(paragraph);
			}
			inline = [];
		};

		element.children.forEach(child => {
			if (child.name && (BLOCKS.has(child.name) || child.hasBlock)) {
				flush();
				nodes.push(...this.block(child, style, context));
			} else {
				inline.push(child);
			}
		});
		flush();

		return this.keepHeadings(nodes);
	}

	/**
	 * Heading at the bottom of a page moves to the next page with its text
	 *
	 * @param {Array} nodes
	 * @returns {Array}
	 */
	keepHeadings(nodes) {
		if (this.tableDepth > 0) {
			return nodes;
		}

		const result = [];
		for (let i = nodes.length - 1; i >= 0; i--) {
			const next = result[0];
			if (nodes[i].headlineLevel && next && !next.pageBreak && nodes[i].pageBreak !== 'after' && (next.unbreakable || next.margin) && this.isSmall(nodes[i])) {
				const { pageBreak, ...heading } = nodes[i];
				if (next.unbreakable) {
					next.stack.unshift(heading);
				} else {
					// reserve space for the beginning of the next block, and then return to its place
					const height = next.image ? next.height + this.fontSize : this.fontSize * (next.table ? 12 : 5);
					next.margin = [next.margin[0], next.margin[1] - height, next.margin[2], next.margin[3]];
					result.unshift({ stack: [heading, { svg: `<svg width="1" height="${height}"></svg>` }], unbreakable: true });
				}
				if (pageBreak) {
					result[0].pageBreak = pageBreak;
				}
			} else {
				result.unshift(nodes[i]);
			}
		}

		return result;
	}

	/**
	 * Content which cannot be broken disappears if it is higher than a page, so only surely smaller content can be unbreakable
	 *
	 * @param {any} content
	 * @returns {boolean}
	 */
	isSmall(content) {
		const { availableWidth, availableHeight } = this.tools;
		const lineLength = availableWidth / (this.fontSize * 0.5);

		// number of lines, every text has at least one
		const getLines = node => {
			if (Array.isArray(node)) {
				return node.reduce((sum, item) => sum + getLines(item), 0);
			}
			if (node === null || typeof node !== 'object') {
				return Math.ceil(String(node).length / lineLength);
			}
			if (node.image) {
				return node.height / (this.fontSize * 1.9);
			}
			if (node.text !== undefined) {
				return [].concat(node.text).reduce((sum, run) => {
					const text = String(run.text ?? run.latex ?? run);
					const scale = (run.fontSize || this.fontSize) / this.fontSize;

					return sum + (text.length / lineLength + text.split('\n').length - 1) * scale * scale + (run.svg || run.latex ? 1 : 0);
				}, 1);
			}

			return 1 + getLines(node.stack ?? node.ul ?? node.ol ?? (node.table ? node.table.body : ''));
		};

		return getLines(content) * this.fontSize * 1.9 < availableHeight * 0.4;
	}

	/**
	 * @param {Array} children texts and inline elements
	 * @param {object} style
	 * @param {object} context
	 * @returns {?object}
	 */
	paragraph(children, style, context) {
		const image = this.singleImage(children);
		if (image) {
			return this.image(image, context);
		}

		const runs = this.runs(children, style);
		if (runs.length === 0) {
			return null;
		}

		if (runs.length === 1 && runs[0].latex !== undefined && runs[0].display) {
			return { text: runs, alignment: 'center', margin: this.styles.math.margin, ...this.takeId() };
		}

		return { text: runs, ...this.paragraphProperties(runs, context), margin: context.margin || [0, 0, 0, 0], ...this.takeId() };
	}

	paragraphProperties(runs, context) {
		const properties = {};
		if (context.direction) {
			properties.rtl = context.direction === 'rtl';
			properties.direction = context.direction;
		} else if (getTextDirection(runs.map(run => typeof run.text === 'string' ? run.text : '').join('')) === 'neutral') {
			properties.rtl = context.isRTL ?? this.isRTL; // only numbers or maths
		}
		if (context.alignment) {
			properties.alignment = context.alignment;
		}

		return properties;
	}

	takeId() {
		if (this.pendingIds.length === 0) {
			return {};
		}

		const id = this.tools.createId();
		this.pendingIds.forEach(name => this.ids.set(name, id));
		this.pendingIds = [];

		return { id: id };
	}

	/**
	 * Inline content as a flat list of texts, with whitespace collapsed as in a browser
	 *
	 * @param {Array} children
	 * @param {object} style
	 * @returns {Array}
	 */
	runs(children, style) {
		const runs = [];

		const addText = (text, style) => {
			const last = runs[runs.length - 1];
			let value = text.replace(/[ \t\r\n\f]+/g, ' ');
			if (value.startsWith(' ') && (!last || (last.text !== undefined && /[ \n]$/.test(last.text)))) {
				value = value.slice(1);
			}
			if (value === '') {
				return;
			}

			// long links and codes would make columns of a table too wide
			const parts = this.tableDepth > 0 ? value.split(LONG_WORD) : [value];
			parts.filter(part => part !== '').forEach(part => {
				const last = runs[runs.length - 1];
				const isLong = parts.length > 1 && LONG_WORD.test(part);
				if (last && last.text !== undefined && last.style === style && last.isLong === isLong) {
					last.text += part;
				} else {
					runs.push({ text: part, style: style, isLong: isLong });
				}
			});
		};

		const addTextWithMath = (text, style) => {
			let position = 0;
			for (const match of text.matchAll(MATH_IN_HTML)) {
				addText(text.slice(position, match.index), style);
				runs.push({ latex: match[1] ?? match[2] ?? match[3], display: match[1] === undefined, style: style });
				position = match.index + match[0].length;
			}
			addText(text.slice(position), style);
		};

		const add = (children, style, hasMath) => children.forEach(child => {
			if (child.text !== undefined) {
				(hasMath ? addTextWithMath : addText)(child.text, style);
				return;
			}

			this.rememberId(child);
			switch (child.name) {
				case 'br': {
					const last = runs[runs.length - 1];
					if (last && last.text !== undefined) {
						last.text = last.text.replace(/ $/, '');
					}
					runs.push({ text: '\n', style: style });
					break;
				}
				case 'img': {
					const image = this.readImage(child);
					if (image) {
						runs.push({ image: image, style: style });
					} else if (child.attributes.alt) {
						addText(child.attributes.alt, style);
					}
					break;
				}
				case 'input':
					if ((child.attributes.type || '').toLowerCase() === 'checkbox') {
						runs.push({ checkbox: child.attributes.checked !== undefined, style: style });
						addText(' ', style);
					}
					break;
				case 'wbr':
					addText('\u200B', style);
					break;
				case 'math-tex':
					runs.push({ latex: textOf(child), display: child.attributes.display !== undefined, style: style });
					break;
				case 'q': {
					const isRTL = getTextDirection(textOf(child)) === 'rtl';
					addText(isRTL ? '«' : '“', style);
					add(child.children, this.inlineStyle(child, style), hasMath);
					addText(isRTL ? '»' : '”', style);
					break;
				}
				default:
					add(child.children, this.inlineStyle(child, style), hasMath && INLINE_STYLES[child.name] !== 'code');
			}
		});
		add(children, style, this.hasMath && !this.options.isMathParsed);

		// spaces at the end
		while (runs.length > 0 && runs[runs.length - 1].text !== undefined) {
			const last = runs[runs.length - 1];
			last.text = last.text.replace(/[ \n]+$/, '');
			if (last.text !== '') {
				break;
			}
			runs.pop();
		}

		return runs.map(run => this.createRun(run));
	}

	/**
	 * @param {object} run
	 * @param {object} run.style
	 * @param {?string} run.text
	 * @param {?boolean} run.isLong
	 * @param {?string} run.latex
	 * @param {?boolean} run.display
	 * @param {?object} run.image
	 * @param {?boolean} run.checkbox
	 * @returns {object} part of the text for pdfmake
	 */
	createRun({ style, text, isLong, latex, display, image, checkbox }) {
		const { _linkTarget: target, ...properties } = style;
		let node;
		if (text !== undefined) {
			node = { text: text, ...properties };
			if (isLong) {
				node.wordBreak = 'break-all';
			}
		} else if (latex !== undefined) {
			node = this.hasMath ? { latex: latex.trim(), display: display, ...properties } : { text: latex.trim(), ...properties };
		} else if (image) {
			const { width, height } = image;
			node = { svg: `<svg width="${width}" height="${height}"><image width="${width}" height="${height}" xlink:href="${image.src}"/></svg>`, link: properties.link };
		} else {
			node = { svg: CHECKBOX(checkbox), width: 0.95, height: 0.95, descent: 0.12, unit: 'em', fontSize: properties.fontSize };
		}
		if (target !== undefined) {
			this.links.push({ node: node, target: target });
		}

		return node;
	}

	inlineStyle(element, style) {
		const css = this.css(element, style);
		const name = INLINE_STYLES[element.name];
		const result = { ...style, ...INLINE_PROPERTIES[element.name] };

		if (element.name !== 'a') {
			Object.assign(result, name && this.scaled(name, style));
		}
		if (name === 'em' && getTextDirection(textOf(element)) === 'rtl') {
			Object.assign(result, this.styles.emArabic);
		}
		if (element.name === 'a') {
			const href = (element.attributes.href || '').replace(/[\u0000-\u0020\u007F]/g, ''); // eslint-disable-line no-control-regex
			if (SAFE_LINK.test(href)) {
				Object.assign(result, this.styles.a, { link: href });
			} else if (href.startsWith('#') && href.length > 1) {
				Object.assign(result, this.styles.a, { _linkTarget: decodeId(href.slice(1)) });
			}
		} else if (element.name === 'font') {
			const color = parseColor(element.attributes.color);
			if (color) {
				result.color = color;
			}
		}

		const background = getBackground(css);
		if (background) {
			result.background = background;
		}

		const direction = this.direction(element);
		if (direction) {
			result.direction = direction;
		}

		return Object.assign(result, this.textStyle(css));
	}

	/**
	 * Small text in a heading is smaller than the heading, not smaller than the text of the document
	 *
	 * @param {string} name
	 * @param {object} style
	 * @returns {object}
	 */
	scaled(name, style) {
		const { fontSize, ...properties } = this.styles[name] || {};

		return fontSize ? { ...properties, fontSize: fontSize * (style.fontSize || this.fontSize) / this.fontSize } : properties;
	}

	/**
	 * @param {object} element
	 * @param {object} style
	 * @param {object} context
	 * @returns {Array}
	 */
	block(element, style, context) {
		if (!BLOCKS.has(element.name)) { // inline element with blocks inside, such as <a><div>
			this.rememberId(element);
			const { direction = context.direction, ...inlineStyle } = this.inlineStyle(element, style);

			return this.blocks(element, inlineStyle, { ...context, direction: direction });
		}

		this.rememberId(element);
		const css = this.css(element, style);
		const direction = this.direction(element) || context.direction;
		const alignment = (element.name === 'center' && 'center') || this.alignment(element, css, direction ? direction === 'rtl' : this.isRTL) || context.alignment;
		const innerContext = { ...context, direction: direction, alignment: alignment };
		const name = element.name;

		let nodes;
		if (/^h[1-6]$/.test(name)) {
			nodes = this.blocks(element, { ...style, ...pick(this.styles[name]), ...this.textStyle(css) }, { ...innerContext, margin: this.styles[name].margin });
			nodes.filter(node => node.text).forEach(node => {
				node.headlineLevel = Number(name[1]);
			});
		} else if (name === 'ul' || name === 'ol' || name === 'menu') {
			nodes = this.list(element, { ...style, ...this.textStyle(css) }, innerContext, css);
		} else if (name === 'table') {
			nodes = this.table(element, { ...style, ...this.textStyle(css) }, innerContext, css);
		} else if (name === 'pre') {
			nodes = this.preformatted(element, { ...style, ...this.scaled('pre', style), ...this.textStyle(css) });
		} else if (name === 'hr') {
			nodes = [this.rule(css)];
		} else if (name === 'blockquote') {
			const isRTL = this.isElementRTL(element, innerContext);
			const content = this.blocks(element, { ...style, ...pick(this.styles.blockquote), ...this.textStyle(css) }, { ...innerContext, margin: this.styles.p.margin });
			nodes = content.length === 0 ? [] : [this.box(content, { ...this.styles.blockquote, side: isRTL ? 'right' : 'left', isRTL: isRTL })];
		} else {
			nodes = this.container(element, style, innerContext, css);
		}

		return this.pageBreaks(nodes, css);
	}

	/**
	 * @param {object} element <p>, <div>, <section>, ...
	 * @param {object} style
	 * @param {object} context
	 * @param {object} css
	 * @returns {Array}
	 */
	container(element, style, context, css) {
		const name = { summary: 'dt', legend: 'dt', td: 'p', th: 'p' }[element.name] || element.name;
		const defaults = this.styles[name] || {};
		const { alignment, ...defaultTextStyle } = pick(defaults);
		const content = this.blocks(
			element,
			{ ...style, ...defaultTextStyle, ...this.textStyle(css) },
			{ ...context, alignment: context.alignment || alignment, margin: defaults.margin || context.margin }
		);
		if (content.length === 0) {
			return [];
		}

		const fillColor = getBackground(css);
		const border = parseBorder(css.border);
		if (fillColor || border) {
			const margin = [0, 0, 0, this.styles.p.margin[3]];

			return [this.box(content, { fillColor: fillColor, border: border, margin: margin, isRTL: this.isElementRTL(element, context) })];
		}

		return content;
	}

	/**
	 * Box with a background, a border around or a thick line on one side
	 *
	 * @param {Array} content
	 * @param {object} properties
	 * @param {?string} properties.fillColor
	 * @param {?object} properties.border
	 * @param {?string} properties.borderColor
	 * @param {?string} properties.side
	 * @param {Array} properties.margin
	 * @param {boolean} properties.isRTL
	 * @returns {object}
	 */
	box(content, { fillColor, border, borderColor, side, margin, isRTL }) {
		const width = border ? border.width : 0;
		const isLine = index => side && index === (side === 'right' ? 1 : 0);

		return {
			table: { widths: ['*'], body: [[{ stack: this.withoutLastMargin(content) }]] },
			rtl: isRTL,
			layout: {
				hLineWidth: () => width,
				vLineWidth: index => isLine(index) ? 3 : width,
				hLineColor: () => border ? border.color : null,
				vLineColor: () => border ? border.color : borderColor,
				fillColor: () => fillColor || null,
				paddingLeft: () => 10,
				paddingRight: () => 10,
				paddingTop: () => 6,
				paddingBottom: () => 6
			},
			margin: margin
		};
	}

	withoutLastMargin(nodes) {
		const last = nodes[nodes.length - 1];
		if (last && last.stack && !last.margin) {
			this.withoutLastMargin(last.stack);
		} else if (last && last.margin) {
			last.margin = [last.margin[0], last.margin[1], last.margin[2], 0];
		}

		return nodes;
	}

	pageBreaks(nodes, css) {
		const isPage = value => /^(?:always|page|left|right)$/i.test(value || '');
		if (nodes.length === 0) {
			return nodes;
		}
		if (isPage(css['break-before'] || css['page-break-before'])) {
			nodes[0].pageBreak = 'before';
		}
		if (isPage(css['break-after'] || css['page-break-after'])) {
			nodes[nodes.length - 1].pageBreak = 'after';
		}
		if (/^avoid/i.test(css['break-inside'] || css['page-break-inside'] || '') && this.isSmall(nodes)) {
			return [{ stack: nodes, unbreakable: true }];
		}

		return nodes;
	}

	list(element, style, context, css) {
		const isOrdered = element.name === 'ol';
		const isRTL = this.isElementRTL(element, context);
		const isNested = context.isInList;
		const itemContext = { ...context, isInList: true, isRTL: isRTL, margin: this.styles.li.margin };

		const items = [];
		element.children.forEach(child => {
			if (child.text !== undefined && child.text.trim() === '') {
				return;
			}
			if (isElement(child, 'ul') || isElement(child, 'ol')) { // list without <li> around, it belongs to the previous item
				items.push(...this.block(child, style, itemContext));
				return;
			}
			items.push(this.listItem(isElement(child, 'li') ? child : { name: 'li', attributes: {}, children: [child] }, style, itemContext));
		});
		if (items.length === 0) {
			return [];
		}

		const { fontSize, color, bold } = style; // for numbers and bullets
		const list = { [isOrdered ? 'ol' : 'ul']: items, rtl: isRTL, margin: isNested ? [0, 0, 0, 0] : this.styles[isOrdered ? 'ol' : 'ul'].margin };
		Object.entries({ fontSize, color, bold }).filter(([, value]) => value !== undefined).forEach(([key, value]) => {
			list[key] = value;
		});

		const type = LIST_TYPES[element.attributes.type] || LIST_TYPES[(css['list-style-type'] || css['list-style'] || '').toLowerCase()];
		if (type) {
			list.type = type;
		} else if (!isOrdered && isNested) {
			list.type = 'circle';
		}
		if (isOrdered) {
			const start = parseInt(element.attributes.start, 10);
			if (Math.abs(start) < 1000000) {
				list.start = start;
			}
			if (element.attributes.reversed !== undefined) {
				list.reversed = true;
			}
		}

		return [list];
	}

	listItem(element, style, context) {
		this.rememberId(element);
		const css = this.css(element, style);
		const content = this.blocks(element, { ...style, ...this.textStyle(css) }, {
			...context,
			direction: this.direction(element) || context.direction,
			alignment: this.alignment(element, css, context.isRTL) || context.alignment
		});

		// the marker is next to the first line, a list as the first content has its own markers
		if (content.length === 0 || content[0].ul || content[0].ol) {
			content.unshift({ text: '' });
		}
		const item = content.length === 1 && content[0].text !== undefined ? content[0] : { stack: content };

		const first = element.children.find(child => child.text === undefined || child.text.trim() !== '');
		const checkbox = first && (isElement(first, 'p') ? first.children[0] : first);
		if (checkbox && checkbox.name === 'input') {
			item.listType = 'none';
		}
		const value = parseInt(element.attributes.value, 10);
		if (Math.abs(value) < 1000000) {
			item.counter = value;
		}

		return item;
	}

	table(element, style, context, css) {
		const { caption, columns, grid, headerRows } = readTable(element, this.options.maxElements);
		if (grid.length === 0 || grid[0].length === 0) {
			return [];
		}

		const isRTL = this.isElementRTL(element, context);
		const columnCount = grid[0].length;
		if (columnCount > 8) { // wide tables have smaller text
			style = { ...style, fontSize: (style.fontSize || this.fontSize) * (columnCount > 12 ? 0.7 : 0.85) };
		}

		const nodes = [];
		if (caption) {
			nodes.push(...this.block(caption, style, { ...context, isRTL: isRTL }));
		}

		this.tableDepth++;
		const groups = getRowGroups(grid, headerRows);
		const body = grid.map((row, rowIndex) => row.map((cell, column) => {
			if (!cell) {
				return '';
			}

			return this.cell(cell, style, { ...context, isRTL: isRTL, isInList: false }, {
				column: columns[column],
				stripeColor: groups[rowIndex] % 2 === 1 ? this.styles.table.stripeColor : null
			});
		}));
		this.tableDepth--;

		// the first rows stay with the header, all of them if they are joined by a cell with rowSpan
		const isHeaderRepeated = this.isSmall(body.slice(0, headerRows));
		const firstRows = groups.filter(group => group === 0).length;
		const areRowsKept = isHeaderRepeated && headerRows > 0 && this.isSmall(body.slice(0, headerRows + firstRows));

		const { borderColor, margin } = this.styles.table;
		const hasBorder = !/^(?:0|none)/i.test(css.border || '') && element.attributes.border !== '0';
		const border = parseBorder(css.border) || { width: 0.6, color: borderColor };
		nodes.push({
			table: { widths: this.widths(element, css, columns, grid), headerRows: isHeaderRepeated ? headerRows : 0, keepWithHeaderRows: areRowsKept ? firstRows : 0, body: body },
			rtl: isRTL,
			layout: {
				hLineWidth: () => hasBorder ? border.width : 0,
				vLineWidth: () => hasBorder ? border.width : 0,
				hLineColor: () => border.color,
				vLineColor: () => border.color,
				paddingLeft: () => 7,
				paddingRight: () => 7,
				paddingTop: () => 3,
				paddingBottom: () => 3
			},
			margin: margin
		});
		const tableAlignment = getTableAlignment(element, css);
		if (tableAlignment) {
			nodes[nodes.length - 1].tableAlignment = tableAlignment;
		}

		return nodes;
	}

	cell({ element, row, section, colSpan, rowSpan }, style, context, { column, stripeColor }) {
		this.rememberId(element);
		const css = this.css(element, style);
		const rowCss = this.css(row, style);
		const sectionCss = section ? this.css(section, style) : {};
		const isHeader = isElement(element, 'th');
		const defaults = this.styles[isHeader ? 'th' : 'td'];

		const direction = this.direction(element) || context.direction;
		// as in browsers, alignment of the table or of its parents is stronger than the default of header cells
		const alignment = this.alignment(element, css, context.isRTL) || this.alignment(row, rowCss, context.isRTL) ||
			(section && this.alignment(section, sectionCss, context.isRTL)) ||
			(isHeader ? context.alignment || defaults.alignment : defaults.alignment || context.alignment);
		const background = getBackground(css) || parseColor(element.attributes.bgcolor) || getBackground(rowCss) || parseColor(row.attributes.bgcolor) ||
			getBackground(sectionCss) || (column && getBackground(parseDeclarations(column.attributes.style)));
		// white text of a header is readable only on its own background
		const defaultTextStyle = background && isHeader ? { ...pick(defaults), color: style.color || 'black' } : pick(defaults);

		const content = this.withoutLastMargin(this.blocks(
			element,
			{ ...style, ...defaultTextStyle, ...this.textStyle(sectionCss), ...this.textStyle(rowCss), ...this.textStyle(css) },
			{ ...context, direction: direction, alignment: alignment, margin: undefined }
		));

		const node = content.length === 1 && content[0].text !== undefined ? content[0] : { stack: content.length > 0 ? content : [''] };
		const fillColor = background || defaults.fillColor || stripeColor;
		if (fillColor) {
			node.fillColor = fillColor;
		}
		const verticalAlignment = (css['vertical-align'] || element.attributes.valign || rowCss['vertical-align'] || row.attributes.valign ||
			sectionCss['vertical-align'] || (section && section.attributes.valign) || 'middle').trim().toLowerCase();
		if (verticalAlignment === 'middle' || verticalAlignment === 'bottom') {
			node.verticalAlignment = verticalAlignment;
		}
		if (colSpan > 1) {
			node.colSpan = colSpan;
		}
		if (rowSpan > 1) {
			node.rowSpan = rowSpan;
		}

		return node;
	}

	/**
	 * Only widths in percent are used, because a table in points could be wider than the page
	 *
	 * @param {object} element
	 * @param {object} css
	 * @param {Array} columns
	 * @param {Array} grid
	 * @returns {Array}
	 */
	widths(element, css, columns, grid) {
		const percent = value => {
			const match = String(value || '').trim().match(/^(\d{1,3}(?:\.\d{1,3})?)%$/);

			return match ? parseFloat(match[1]) : null;
		};
		const isFullWidth = percent(css.width || element.attributes.width) >= 95;
		const getWidth = element => percent(parseDeclarations(element.attributes.style).width || element.attributes.width);

		const widths = grid[0].map((_, index) => {
			const elements = grid.map(row => row[index]).filter(cell => cell && cell.colSpan === 1).map(cell => cell.element);

			return [columns[index], ...elements].filter(element => element).map(getWidth).find(width => width) || null;
		});
		const sum = widths.reduce((sum, width) => sum + width, 0);
		const rest = isFullWidth ? '*' : 'auto';

		return widths.map(width => width && sum <= 100.5 ? `${width}%` : rest);
	}

	preformatted(element, style) {
		const text = textOf(element).replace(/^\r?\n/, '').replace(/\s+$/, '').replace(/\r\n?/g, '\n');
		if (text === '') {
			return [];
		}

		const { fillColor, margin } = this.styles.pre;
		const { _linkTarget, ...properties } = style; // eslint-disable-line no-unused-vars

		return [this.box([{ text: text, ...properties, rtl: false, direction: 'ltr', alignment: 'left', preserveLeadingSpaces: true, ...this.takeId() }], {
			fillColor: fillColor, margin: margin, isRTL: false
		})];
	}

	rule(css) {
		const color = parseColor(css['border-color'] || css.color) || (parseBorder(css['border-top'] || css.border) || {}).color || this.styles.hr.color;

		return {
			table: { widths: ['*'], body: [[{ text: '', fontSize: 1 }]] },
			layout: {
				hLineWidth: index => index === 0 ? 0.7 : 0, vLineWidth: () => 0, hLineColor: () => color,
				paddingLeft: () => 0, paddingRight: () => 0, paddingTop: () => 0, paddingBottom: () => 0
			},
			margin: this.styles.hr.margin
		};
	}

	/**
	 * @param {Array} children
	 * @returns {?object} image which is alone in the paragraph
	 */
	singleImage(children) {
		const content = children.filter(child => child.text === undefined || child.text.trim() !== '');
		if (content.length !== 1 || content[0].text !== undefined) {
			return null;
		}
		if (isElement(content[0], 'a') || isElement(content[0], 'picture')) {
			const image = this.singleImage(content[0].children);
			const href = (content[0].attributes.href || '').trim();

			return image && SAFE_LINK.test(href) ? { ...image, link: href } : image;
		}
		if (!isElement(content[0], 'img')) {
			return null;
		}

		return this.readImage(content[0]);
	}

	image({ src, width, height, link }, context) {
		const image = { image: src, width: width, height: height, margin: this.tableDepth > 0 ? [0, 0, 0, 0] : this.styles.img.margin };
		image.alignment = context.alignment || (context.isRTL ?? this.isRTL ? 'right' : 'left');
		if (link) {
			image.link = link;
		}

		return image;
	}

	/**
	 * @param {object} element <img>
	 * @returns {?object} src for pdfmake and dimensions in points
	 */
	readImage(element) {
		const src = element.attributes.src || '';
		let image = readImage(src);
		if (!image && this.options.resolveImage) { // the application decides what to use for paths and URLs
			image = readImage(this.options.resolveImage(src));
		}
		if (!image) {
			return null;
		}

		const css = parseDeclarations(element.attributes.style);
		const maxWidth = this.tools.availableWidth * (this.tableDepth > 0 ? 0.5 : 1);
		const maxHeight = Math.min(this.tools.availableHeight * 0.9, 2000);
		const getSize = (value, max) => /%\s*$/.test(value || '') ? max * parseFloat(value) / 100 : parseLength(value, this.fontSize);
		const ratio = image.width / image.height;

		let width = getSize(css.width || element.attributes.width, maxWidth);
		let height = getSize(css.height || element.attributes.height, maxHeight);
		width = width || (height ? height * ratio : image.width * 0.75);
		height = height || width / ratio;
		const scale = Math.min(1, maxWidth / width, maxHeight / height);

		return { src: image.src, width: width * scale, height: height * scale };
	}
}

/**
 * @param {object} root tree of HTML elements
 * @param {object} options
 * @param {object} tools
 * @returns {Array} nodes of pdfmake
 */
export default function convert(root, options, tools) {
	return new Converter(options, tools).convert(root);
}
