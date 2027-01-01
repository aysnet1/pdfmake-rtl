/* Colours the code of the examples: strings by the direction of their text, and comments. */
(function (root) {
	'use strict';

	const token = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\[\s\S]|[^`\\])*`?)|([&<>])/g;
	const arabic = '[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]';
	const startsRight = new RegExp(`^[^A-Za-z\u00c0-\u024f]*?${arabic}`);
	const rightLetters = new RegExp(arabic, 'g');
	const leftLetters = /[A-Za-z\u00c0-\u024f]/g;
	const count = (text, letters) => (text.match(letters) || []).length;
	// the rule of pdfmake-rtl for a paragraph
	const isRight = text => startsRight.test(text) || count(text, rightLetters) > count(text, leftLetters);
	const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
	const escape = text => text.replace(/[&<>]/g, c => entities[c]);

	root.highlightCode = code => code.replace(token, (match, comment, string) => {
		if (comment) {
			return `<i>${escape(comment)}</i>`;
		}
		if (string) {
			return `<b class="${isRight(string) ? 'r' : 'l'}">${escape(string)}</b>`;
		}
		return escape(match);
	});
})(typeof globalThis === 'object' ? globalThis : self);
