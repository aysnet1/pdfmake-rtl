/* Colours the code of the examples: strings by the direction of their text, comments, numbers, and the words to notice. */
(function (root) {
	'use strict';

	const source = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\[\s\S]|[^`\\])*`?)|(FOCUS)|(\b(?:const|async|await|function|return|new|null|true|false|\d[\d.]*)\b)|([&<>])/.source;
	const arabic = '[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]';
	const startsRight = new RegExp(`^[^A-Za-z\u00c0-\u024f]*?${arabic}`);
	const rightLetters = new RegExp(arabic, 'g');
	const leftLetters = /[A-Za-z\u00c0-\u024f]/g;
	const count = (text, letters) => (text.match(letters) || []).length;
	// the rule of pdfmake-rtl for a paragraph
	const isRight = text => startsRight.test(text) || count(text, rightLetters) > count(text, leftLetters);
	const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
	const escape = text => text.replace(/[&<>]/g, c => entities[c]);

	/**
	 * @param {string} code
	 * @param {string} focus parts of the code to mark, separated by commas
	 * @returns {string} HTML
	 */
	root.highlightCode = (code, focus = '') => {
		const words = focus.split(',').map(word => word.trim()).filter(Boolean).map(word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
		const token = new RegExp(source.replace('FOCUS', () => words.length ? `\\b(?:${words.join('|')})\\b` : '(?!)'), 'g');

		return code.replace(token, (match, comment, string, marked, value) => {
			if (comment) {
				return `<i>${escape(comment)}</i>`;
			}
			if (string) {
				// \n has its own direction, so that the letters around it stay in order
				return isRight(string) ? `<b class="r">${escape(string).replace(/\\./g, '<b class="l">$&</b>')}</b>` : `<b class="l">${escape(string)}</b>`;
			}
			if (marked) {
				return `<mark>${escape(marked)}</mark>`;
			}
			return value ? `<u>${value}</u>` : escape(match);
		});
	};
})(typeof globalThis === 'object' ? globalThis : self);
