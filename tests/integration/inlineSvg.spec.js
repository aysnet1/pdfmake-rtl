import assert from 'node:assert';
import pdfmake from '../../src/index.js';
import { render } from './extensions/helpers.js';

describe('Integration test: SVG inside of text and extensions', function () {
	const SVG = '<svg width="20" height="30"><rect width="20" height="30" fill="currentColor"/></svg>';
	const none = { contentTypes: {} };

	it('should place SVG on the baseline and make the line higher', async function () {
		const { lines } = await render([{ text: ['before ', { svg: SVG, descent: 5 }, ' after'], fontSize: 12 }, 'next'], none);
		const [line, next] = lines;
		const image = line.inlines.find(inline => inline._svg);

		assert.deepEqual(image._svg, { width: 20, height: 30, ascent: 25, descent: 5 });
		assert.ok(next.y - line.y >= 30);
		assert.ok(image.x > 0 && line.inlines[line.inlines.length - 1].x > image.x);
	});

	it('should use dimensions relative to the font size and color of the text', async function () {
		const { lines } = await render([{ text: [{ svg: SVG, width: 2, height: 1, unit: 'em' }], fontSize: 20, color: '#123456' }], none);
		const [image] = lines[0].inlines;

		assert.deepEqual([image.width, image.height], [40, 20]);
		assert.ok(image.svg.includes('fill="#123456"'));
	});

	it('should move SVG to the next line and follow right-to-left order', async function () {
		const { lines } = await render([{ text: ['كلمة ', { svg: SVG }, ' ثانية'] }, { text: ['word '.repeat(19), { svg: SVG, width: 100 }] }], none);
		const image = lines[0].inlines.find(inline => inline._svg);

		assert.ok(lines[0].inlines.some(inline => inline.x < image.x) && lines[0].inlines.some(inline => inline.x > image.x));
		assert.equal(lines.length, 3);
		assert.ok(lines[2].inlines.some(inline => inline._svg));
	});

	it('should shrink SVG which is wider than the page', async function () {
		const { lines } = await render([{ text: [{ svg: SVG, width: 1000, height: 100 }] }], none);

		assert.ok(Math.abs(lines[0].inlines[0].width - 515.28) < 0.1);
		assert.ok(Math.abs(lines[0].inlines[0].height - 51.5) < 0.1);
	});

	it('should break a long word of single letters and SVG', async function () {
		const { lines } = await render([
			{ text: Array.from({ length: 2000 }, (_, i) => ({ text: 'a', bold: i % 2 === 0 })) },
			{ text: Array.from({ length: 100 }, () => [{ svg: SVG }, { text: ')' }]).flat() }
		], none);

		assert.ok(lines.length > 20);
		assert.ok(lines.every(line => line.right <= 555.3));
		assert.equal(lines.reduce((count, line) => count + line.inlines.length, 0), 2200);
	});

	it('should lay out very long words fast', async function () {
		const { lines } = await render(['a.'.repeat(20000)], none);

		assert.equal(lines.map(line => line.text).join('').length, 40000);
		assert.ok(lines.every(line => line.right <= 555.3));
	});

	it('should lay out many parts of one word fast', async function () {
		const start = Date.now();
		await render([{ text: Array.from({ length: 30000 }, (_, i) => ({ text: '~a', bold: i % 2 === 0 })) }], none);

		assert.ok(Date.now() - start < 5000); // it was more than 8 seconds when every part looked at all others
	});

	it('should explain which extension is missing', async function () {
		await assert.rejects(render([{ markdown: '# a' }], none), /pdfmake\.use\(require\('pdfmake-rtl\/markdown'\)\(\)\)/);
	});

	it('should accept only valid extensions', function () {
		assert.throws(() => pdfmake.use(), /'extension' has an invalid type/);
		assert.throws(() => pdfmake.use({ contentTypes: { a: 1 } }), /'extension' has an invalid type/);
	});
});
