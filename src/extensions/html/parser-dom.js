import { TreeBuilder } from './tree.js';

const getAttributes = element => {
	const attributes = {};
	for (const { name, value } of Array.from(element.attributes)) {
		attributes[name] = value;
	}

	return attributes;
};

const ELEMENT_NODE = 1;
const TEXT_NODE = 3;

/**
 * Uses the parser of the browser. A document created by DOMParser is inert: it runs no scripts and loads no images.
 *
 * @param {string} html
 * @param {object} limits
 * @returns {object} root of the tree
 */
export default function parseHtml(html, limits) {
	if (typeof DOMParser === 'undefined') {
		throw new Error("DOMParser is not available here (web worker?), use the files from 'pdfmake-rtl/build/extensions/node'");
	}

	const { body } = new DOMParser().parseFromString(html, 'text/html');
	const builder = new TreeBuilder(limits);
	builder.open('body', getAttributes(body));

	// without recursion, because the document can be deeper than the call stack
	let node = body.firstChild;
	while (node) {
		if (node.nodeType === TEXT_NODE) {
			builder.text(node.data);
		} else if (node.nodeType === ELEMENT_NODE) {
			builder.open(node.localName, getAttributes(node));
			if (node.firstChild) {
				node = node.firstChild;
				continue;
			}
			builder.close();
		}

		while (node && !node.nextSibling) {
			node = node.parentNode === body ? null : node.parentNode;
			if (node) {
				builder.close();
			}
		}
		node = node && node.nextSibling;
	}

	return builder.root;
}
