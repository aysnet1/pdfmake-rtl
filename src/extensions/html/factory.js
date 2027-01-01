import convert from './convert.js';
import { getNodeOptions } from './options.js';

/**
 * @param {Function} parseHtml parser for this environment
 * @returns {Function} creates the extension: pdfmake.use(html({ color: '#00695c' }))
 */
export default function createHtml(parseHtml) {
	/**
	 * @param {object} options
	 * @param {?string} options.color main color of headings and tables
	 * @param {?object} options.styles changes of the default look, for example { h1: { fontSize: 30 } }
	 * @param {?boolean} options.rtl direction, it is detected if it is not defined
	 * @param {?(src: string) => ?string} options.resolveImage returns data URL for <img src> which is a path or a URL
	 * @param {?number} options.maxLength
	 * @param {?number} options.maxElements
	 * @param {?number} options.maxDepth
	 * @returns {object}
	 */
	return function html(options = {}) {
		return {
			contentTypes: {
				html: (value, properties, tools) => {
					const node = getNodeOptions(options, value, properties, 'html');

					return { ...node.properties, stack: convert(parseHtml(value, node.options), node.options, tools) };
				}
			}
		};
	};
}
