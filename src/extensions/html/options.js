import { isObject, isString } from '../../helpers/variableType.js';

const DEFAULTS = {
	maxLength: 5000000, // characters, images inside of the text included
	maxElements: 50000,
	maxDepth: 60
};

// The document definition can come from a user, so only these options can be changed there. The others are set by the application.
const NODE_OPTIONS = ['styles', 'color', 'rtl', 'fontSize'];

/**
 * @param {object} options options of the extension
 * @param {any} value HTML or Markdown
 * @param {object} properties other properties of the node
 * @param {string} type name of the content type
 * @returns {object} options for one node and properties which belong to the result
 */
export function getNodeOptions(options, value, properties, type) {
	const result = { ...DEFAULTS, ...options };
	if (!isString(value)) {
		throw new Error(`Content '${type}' has an invalid type. String expected.`);
	}
	if (value.length > result.maxLength) {
		throw new Error(`Content '${type}' is longer than ${result.maxLength} characters, see option 'maxLength'`);
	}

	const rest = { ...properties };
	NODE_OPTIONS.forEach(name => {
		if (rest[name] !== undefined) {
			result[name] = rest[name];
			delete rest[name];
		}
	});
	if (typeof result.rtl === 'boolean') {
		rest.rtl = result.rtl;
	}
	if (isObject(options.styles) && isObject(properties.styles)) {
		result.styles = { ...options.styles, ...properties.styles };
	}

	return { options: result, properties: rest };
}
