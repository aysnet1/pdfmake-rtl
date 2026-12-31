/**
 * Webpack loader which replaces strings in a module source.
 *
 * Options:
 *   replacements  array of { pattern: string, replacement: string }
 *
 * @param {string} source
 * @param {?object} map
 */
module.exports = function (source, map) {
	const { replacements } = this.getOptions();

	for (const { pattern, replacement } of replacements) {
		source = source.split(pattern).join(replacement);
	}

	this.callback(null, source, map);
};
