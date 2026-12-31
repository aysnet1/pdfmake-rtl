import { Marked } from 'marked';
import convert from '../html/convert.js';
import createHtml from '../html/factory.js';
import { getNodeOptions } from '../html/options.js';
import { createHeadingRenderer, createStrongExtension, mathExtensions } from './syntax.js';

const DEFAULT_MAX_TIME = 5000;

/**
 * @param {Function} parseHtml parser for this environment
 * @returns {Function} creates the extension: pdfmake.use(markdown())
 */
export default function createMarkdown(parseHtml) {
	const html = createHtml(parseHtml);

	/**
	 * Adds { markdown: '...' }, and { html: '...' } too, because Markdown can contain HTML
	 *
	 * @param {object} options the same as for HTML, and
	 * @param {?boolean} options.breaks end of a line in Markdown is a new line in PDF
	 * @param {?number} options.maxTime time to read one Markdown text in milliseconds
	 * @returns {object}
	 */
	return function markdown(options = {}) {
		// some texts, such as thousands of unpaired asterisks, take a very long time to read
		const maxTime = options.maxTime || DEFAULT_MAX_TIME;
		let deadline = 0;
		let timeError = null;
		const strongExtension = createStrongExtension(() => {
			if (Date.now() > deadline) {
				timeError = `Content 'markdown' cannot be read in ${maxTime} ms, see option 'maxTime'`;
				throw new Error(timeError);
			}
		});

		const createParser = extensions => {
			const parser = new Marked({ gfm: true, breaks: options.breaks === true, async: false });
			const renderer = createHeadingRenderer();
			parser.use({ extensions: extensions, renderer: { heading: renderer.heading } });

			return { parser: parser, renderer: renderer };
		};
		const withoutMath = createParser([strongExtension]);
		const withMath = createParser([strongExtension, ...mathExtensions]);

		return {
			contentTypes: {
				...html(options).contentTypes,
				markdown: (value, properties, tools) => {
					const node = getNodeOptions(options, value, properties, 'markdown');
					const { parser, renderer } = tools.contentTypes.latex ? withMath : withoutMath;
					renderer.reset();
					deadline = Date.now() + maxTime;
					timeError = null;
					let source;
					try {
						source = parser.parse(String(value));
					} catch (error) {
						throw timeError ? new Error(timeError) : error; // the parser adds its own text to messages of errors
					}

					return {
						...node.properties,
						stack: convert(parseHtml(source, node.options), { ...node.options, isMathParsed: true }, tools)
					};
				}
			}
		};
	};
}
