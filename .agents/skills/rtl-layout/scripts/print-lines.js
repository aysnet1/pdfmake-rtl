#!/usr/bin/env node
/*
 * Prints the text lines of a document as they are drawn, from left to right.
 *
 * Usage (from the root of the repository, after `npm run build:node`):
 *   node .agents/skills/rtl-layout/scripts/print-lines.js "{ content: ['مرحبا 2026'] }"
 *   node .agents/skills/rtl-layout/scripts/print-lines.js path/to/definition.js
 *
 * The file exports the document definition. "|" separates inlines.
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '../../../..');
const input = process.argv[2];

if (!input) {
	console.error('Usage: print-lines.js "<document definition>" | <file.js>');
	process.exit(1);
}
if (!fs.existsSync(path.join(root, 'js/Printer.js'))) {
	console.error('Folder js is missing, run `npm run build:node` first.');
	process.exit(1);
}

const Printer = require(path.join(root, 'js/Printer')).default;
const Renderer = require(path.join(root, 'js/Renderer')).default;
const fonts = { ...require(path.join(root, 'fonts/Roboto')), ...require(path.join(root, 'fonts/Cairo')) };
const docDefinition = fs.existsSync(input) ? require(path.resolve(input)) : new Function(`return (${input});`)();

const renderPages = Renderer.prototype.renderPages;
Renderer.prototype.renderPages = function (pages) {
	pages.forEach((page, index) => {
		page.items.filter(item => item.type === 'line').forEach(({ item: line }) => {
			const right = line.x + Math.max(...line.inlines.map(inline => inline.x + inline.width));
			const text = line.inlines.map(inline => inline.text).join('|');
			const font = [...new Set(line.inlines.map(inline => inline.font.name))].join(', ');
			console.log(`page ${index + 1}  y ${line.y.toFixed(1)}  x ${line.x.toFixed(1)} to ${right.toFixed(1)}  "${text}"  ${font}`);
		});
	});
	return renderPages.call(this, pages);
};

new Printer(fonts).createPdfKitDocument(docDefinition).then(pdf => pdf.end(), error => {
	console.error(error.stack);
	process.exit(1);
});
