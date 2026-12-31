import { Parser } from 'htmlparser2';
import { TreeBuilder } from './tree.js';

/**
 * @param {string} html
 * @param {object} limits
 * @returns {object} root of the tree
 */
export default function parseHtml(html, limits) {
	const builder = new TreeBuilder(limits);
	const parser = new Parser({
		onopentag: (name, attributes) => builder.open(name, attributes),
		ontext: text => builder.text(text),
		onclosetag: () => builder.close()
	});
	parser.end(html);

	return builder.root;
}
