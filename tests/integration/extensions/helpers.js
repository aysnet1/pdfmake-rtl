import { createRequire } from 'node:module';
import zlib from 'node:zlib';
import Printer from '../../../src/Printer.js';
import Renderer from '../../../src/Renderer.js';

const require = createRequire(import.meta.url);
const fonts = { ...require('../../../fonts/Roboto'), ...require('../../../fonts/Cairo') };

/**
 * Creates PDF and returns its pages too, before they are drawn
 *
 * @param {any} content
 * @param {object} extensions
 * @param {object} docDefinition
 * @returns {Promise}
 */
async function render(content, extensions, docDefinition = {}) {
	let pages;
	const renderPages = Renderer.prototype.renderPages;
	Renderer.prototype.renderPages = function (result) {
		pages = result;
		return renderPages.call(this, result);
	};

	let pdf;
	try {
		const contentTypes = Object.assign({}, ...[].concat(extensions).map(extension => extension.contentTypes));
		const document = await new Printer(fonts).createPdfKitDocument({ compress: false, ...docDefinition, content: content }, { contentTypes: contentTypes });
		const chunks = [];
		pdf = await new Promise((resolve, reject) => {
			document.on('data', chunk => chunks.push(chunk));
			document.on('end', () => resolve(Buffer.concat(chunks).toString('latin1')));
			document.on('error', reject);
			document.end();
		});
	} finally {
		Renderer.prototype.renderPages = renderPages;
	}

	const lines = pages.flatMap((page, index) => page.items.filter(item => item.type === 'line').map(({ item: line }) => ({
		page: index + 1,
		x: line.x + Math.min(...line.inlines.map(inline => inline.x)),
		y: line.y,
		right: line.x + Math.max(...line.inlines.map(inline => inline.x + inline.width)),
		text: line.inlines.map(inline => inline.text).join('').trim(),
		inlines: line.inlines
	})));

	return { pages: pages, lines: lines, pdf: pdf };
}

/**
 * Functions of the library which the extensions use
 *
 * @param {object} contentTypes
 * @returns {object}
 */
function createTools(contentTypes = {}) {
	let id = 0;

	return {
		contentTypes: contentTypes,
		defaultStyle: { fontSize: 10 },
		availableWidth: 500,
		availableHeight: 700,
		isInline: false,
		createId: () => `id${++id}`,
		measureText: text => ({ font: 'Cairo', width: text.length / 2 })
	};
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
	for (let k = 0; k < 8; k++) {
		n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1;
	}
	return n >>> 0;
});

/**
 * @param {number} width
 * @param {number} height
 * @param {number} unpackedLength
 * @returns {string} data URL of PNG with transparency
 */
function createPNG(width, height, unpackedLength = height * (width * 4 + 1)) {
	const chunk = (type, data) => {
		const content = Buffer.concat([Buffer.from(type), data]);
		const length = Buffer.alloc(4);
		length.writeUInt32BE(data.length);
		const crc = Buffer.alloc(4);
		crc.writeUInt32BE((content.reduce((value, byte) => crcTable[(value ^ byte) & 255] ^ (value >>> 8), 0xFFFFFFFF) ^ 0xFFFFFFFF) >>> 0);
		return Buffer.concat([length, content, crc]);
	};
	const header = Buffer.alloc(13);
	header.writeUInt32BE(width, 0);
	header.writeUInt32BE(height, 4);
	header.set([8, 6], 8);

	return `data:image/png;base64,${Buffer.concat([
		Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
		chunk('IHDR', header),
		chunk('IDAT', zlib.deflateSync(Buffer.alloc(unpackedLength))),
		chunk('IEND', Buffer.alloc(0))
	]).toString('base64')}`;
}

export { render, createTools, createPNG };
