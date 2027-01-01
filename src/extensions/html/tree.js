/*
 * Simple tree of HTML elements: { name, attributes, children, hasBlock } and { text }. Each environment has its own parser
 * (parser-dom.js, parser-node.js), but both fill the tree through this class, so limits are the same everywhere.
 */

export const BLOCKS = new Set([
	'address', 'article', 'aside', 'blockquote', 'body', 'center', 'dd', 'details', 'dialog', 'div', 'dl', 'dt', 'fieldset',
	'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hr', 'html', 'legend', 'li',
	'main', 'menu', 'nav', 'ol', 'p', 'pre', 'section', 'summary', 'table', 'ul', 'caption', 'colgroup', 'col', 'thead',
	'tbody', 'tfoot', 'tr', 'td', 'th'
]);

// elements which have no printable content, or content which could run or load something
const IGNORED = new Set([
	'applet', 'area', 'audio', 'base', 'button', 'canvas', 'datalist', 'embed', 'frame', 'frameset', 'head', 'iframe', 'link',
	'map', 'math', 'meta', 'noembed', 'noframes', 'noscript', 'object', 'param', 'script', 'select', 'source',
	'style', 'svg', 'template', 'textarea', 'title', 'track', 'video'
]);

export class TreeBuilder {
	/**
	 * @param {object} limits
	 * @param {number} limits.maxDepth
	 * @param {number} limits.maxElements
	 */
	constructor({ maxDepth, maxElements }) {
		this.root = { name: 'body', attributes: {}, children: [], hasBlock: true };
		this.stack = [this.root];
		this.maxDepth = maxDepth;
		this.maxElements = maxElements;
		this.elements = 0;
		this.ignoredDepth = 0;
	}

	open(name, attributes) {
		if (this.ignoredDepth > 0 || IGNORED.has(name)) {
			this.ignoredDepth++;
			return;
		}
		if (++this.elements > this.maxElements) {
			throw new Error(`HTML has more than ${this.maxElements} elements, see option 'maxElements'`);
		}
		if (this.stack.length > this.maxDepth) {
			throw new Error(`HTML has more than ${this.maxDepth} nested elements, see option 'maxDepth'`);
		}

		const element = { name: name, attributes: attributes, children: [], hasBlock: false };
		if (BLOCKS.has(name)) {
			for (let i = this.stack.length - 1; i > 0 && !this.stack[i].hasBlock; i--) {
				this.stack[i].hasBlock = true;
			}
		}
		this.stack[this.stack.length - 1].children.push(element);
		this.stack.push(element);
	}

	text(text) {
		if (this.ignoredDepth > 0) {
			return;
		}

		const { children } = this.stack[this.stack.length - 1];
		const last = children[children.length - 1];
		if (last && last.text !== undefined) {
			last.text += text;
		} else {
			children.push({ text: text });
		}
	}

	close() {
		if (this.ignoredDepth > 0) {
			this.ignoredDepth--;
		} else if (this.stack.length > 1) {
			this.stack.pop();
		}
	}
}
