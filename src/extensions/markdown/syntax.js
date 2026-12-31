/*
 * Additions to the syntax of Markdown
 */

const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const renderMath = ({ source, isDisplay }) => `<math-tex${isDisplay ? ' display' : ''}>${escape(source)}</math-tex>`;

const createMath = (raw, source, isDisplay) => ({ type: isDisplay ? 'displayMath' : 'inlineMath', raw: raw, source: source.trim(), isDisplay: isDisplay });

// Text with $ in it stays a text: a price has a space after or before it ("5$ or 10$", "$5 and $10")
const INLINE_MATH = /^(?:\$\$((?:[^$\\]|\\[^]){1,2000}?)\$\$|\$((?:[^$\\\n]|\\[^\n]){1,1000}?)\$(?!\d)|\\\(([^\n]{1,1000}?)\\\)|\\\[([^\n]{1,1000}?)\\\])/;
const BLOCK_MATH = /^ {0,3}(?:\$\$((?:[^$\\]|\\[^]){1,5000}?)\$\$|\\\[([^]{1,5000}?)\\\]|```(?:math|latex|tex)[ \t]*\n([^]{1,5000}?)\n```)[ \t]*(?:\n|$)/;

export const mathExtensions = [
	{
		name: 'displayMath',
		level: 'block',
		start: source => {
			const match = source.match(/^ {0,3}(?:\$\$|\\\[)/m);

			return match ? match.index : undefined;
		},
		tokenizer: source => {
			const match = source.match(BLOCK_MATH);

			return match ? createMath(match[0], match[1] ?? match[2] ?? match[3], true) : undefined;
		},
		renderer: token => `<p>${renderMath(token)}</p>\n`
	},
	{
		name: 'inlineMath',
		level: 'inline',
		start: source => {
			const index = source.search(/\$|\\[([]/);

			return index === -1 ? undefined : index;
		},
		tokenizer: source => {
			const match = source.match(INLINE_MATH);
			if (!match || (match[2] !== undefined && /^\s|\s$/.test(match[2]))) {
				return undefined;
			}

			return createMath(match[0], match[1] ?? match[2] ?? match[3] ?? match[4], match[1] !== undefined || match[4] !== undefined);
		},
		renderer: token => renderMath(token)
	}
];

/**
 * CommonMark does not close bold text between a punctuation mark and a letter, so "**ملاحظة:**النص" would keep its
 * asterisks. It is a common way to write in Arabic.
 *
 * @param {Function} checkTime is called for every part of the text
 * @returns {object}
 */
export const createStrongExtension = checkTime => ({
	name: 'strongText',
	level: 'inline',
	start: source => {
		checkTime();
		const index = source.indexOf('**');

		return index === -1 ? undefined : index;
	},
	tokenizer(source) {
		checkTime();
		const match = source.match(/^\*\*(?![\s*])([^*\n]{1,2000})\*\*(?!\*)/);
		if (!match || /[\s\\]$/.test(match[1]) || match[1].split('`').length % 2 === 0) {
			return undefined;
		}

		return { type: 'strongText', raw: match[0], tokens: this.lexer.inlineTokens(match[1]) };
	},
	renderer(token) {
		return `<strong>${this.parser.parseInline(token.tokens)}</strong>`;
	}
});

/**
 * Headings have the same ids as on GitHub, so links like [الأهداف](#الأهداف) work
 *
 * @returns {object}
 */
export const createHeadingRenderer = () => {
	let counts = new Map();

	return {
		reset: () => {
			counts = new Map();
		},
		heading({ tokens, depth, text }) {
			const slug = text.toLowerCase().replace(/<[^<>]*>/g, '').replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');
			const count = counts.get(slug) || 0;
			counts.set(slug, count + 1);

			return `<h${depth} id="${slug}${count > 0 ? `-${count}` : ''}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
		}
	};
};
