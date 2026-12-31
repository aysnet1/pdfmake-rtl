'use strict';

const assert = require('assert');
const fs = require('fs');
const http = require('http');
const sinon = require('sinon');
const fontkit = require('fontkit');

const PdfMakeBase = require('../../js/base').default;
const OutputDocumentServer = require('../../js/OutputDocumentServer').default;
const { VirtualFileSystem } = require('../../js/virtual-fs');

const ROBOTO = 'tests/fonts/Roboto-Regular.ttf';
const ROBOTO_BOLD = 'tests/fonts/Roboto-Medium.ttf';
const ARABIC = 'examples/fonts/Cairo-Regular.ttf';
const ARABIC_BOLD = 'examples/fonts/Cairo-Bold.ttf';

// new instance for every test, module pdfmake is a singleton
class PdfMake extends PdfMakeBase {
	constructor() {
		super();
		this.virtualfs = new VirtualFileSystem();
		this.addFont('Roboto', ROBOTO);
	}

	_transformToDocument(doc) {
		return new OutputDocumentServer(doc);
	}
}

const getFontNames = pdf => [...new Set([...pdf.toString('latin1').matchAll(/\/BaseFont \/[A-Z]{6}\+([^\s/]+)/g)].map(match => match[1]))].sort();

describe('addFont', function () {
	let pdfmake;

	const render = async content => (await pdfmake.createPdf({ content, compress: false }).getBuffer());

	beforeEach(function () {
		sinon.stub(console, 'warn');
		pdfmake = new PdfMake();
	});

	afterEach(function () {
		sinon.restore();
	});

	it('should use one file for all styles', function () {
		pdfmake.addFont('MyFont', ARABIC);
		assert.deepEqual(pdfmake.fonts.MyFont, { normal: ARABIC, bold: ARABIC, italics: ARABIC, bolditalics: ARABIC });
	});

	it('should replace missing styles with the closest one', function () {
		pdfmake.addFont('A', { normal: 'n', bold: 'b' });
		assert.deepEqual(pdfmake.fonts.A, { normal: 'n', bold: 'b', italics: 'n', bolditalics: 'b' });
		pdfmake.addFont('B', { normal: 'n', italics: 'i' });
		assert.deepEqual(pdfmake.fonts.B, { normal: 'n', bold: 'n', italics: 'i', bolditalics: 'i' });
		pdfmake.addFont('C', { bold: 'b' });
		assert.deepEqual(pdfmake.fonts.C, { normal: 'b', bold: 'b', italics: 'b', bolditalics: 'b' });
	});

	it('should keep the other fonts', function () {
		pdfmake.addFont('MyFont', ARABIC);
		pdfmake.addFonts({ Other: { normal: 'other.ttf' } });
		assert.deepEqual(Object.keys(pdfmake.fonts), ['Roboto', 'MyFont', 'Other']);
	});

	it('should reject wrong parameters', function () {
		assert.throws(() => pdfmake.addFont('', ARABIC), /'name'/);
		assert.throws(() => pdfmake.addFont('MyFont'), /'source'/);
		assert.throws(() => pdfmake.addFont('MyFont', null), /'source'/);
		assert.throws(() => pdfmake.addFont('MyFont', {}), /'source'/);
		assert.throws(() => pdfmake.addFont('MyFont', { normal: ARABIC, italic: ARABIC }), /Unknown font style 'italic'/);
		assert.throws(() => pdfmake.setArabicFont(1), /'name'/);
	});

	it('should render with a font from file', async function () {
		pdfmake.addFont('MyFont', ARABIC);
		assert.deepEqual(getFontNames(await render({ text: 'text', font: 'MyFont', bold: true })), ['Cairo-Regular']);
	});

	it('should render with a font from binary data', async function () {
		const buffer = fs.readFileSync(ARABIC);
		for (const source of [buffer, new Uint8Array(buffer), new Uint8Array(buffer).buffer]) {
			pdfmake.addFont('MyFont', source);
			assert.deepEqual(getFontNames(await render({ text: 'text', font: 'MyFont' })), ['Cairo-Regular']);
		}
	});

	it('should render with a font from URL and check the policy', async function () {
		let headers;
		const server = http.createServer((req, res) => {
			headers = req.headers;
			res.end(fs.readFileSync(ARABIC));
		});
		await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));

		try {
			const url = `http://127.0.0.1:${server.address().port}/font.ttf`;
			pdfmake.addFont('MyFont', { url, headers: { 'x-key': 'value' } });
			assert.deepEqual(getFontNames(await render({ text: 'text', font: 'MyFont' })), ['Cairo-Regular']);
			assert.equal(headers['x-key'], 'value');

			pdfmake.addFont('MyFont', url);
			pdfmake.setUrlAccessPolicy(() => false);
			await assert.rejects(render({ text: 'text', font: 'MyFont' }), /URL access policy/);
		} finally {
			server.close();
		}
	});

	it('should respect the local access policy', async function () {
		pdfmake.addFont('MyFont', ARABIC);
		pdfmake.setLocalAccessPolicy(file => file !== ARABIC);
		await assert.rejects(render({ text: 'text', font: 'MyFont' }), /local access policy/);
	});

	it('should use the chosen font for Arabic text only', async function () {
		pdfmake.addFont('Cairo', ROBOTO_BOLD); // not used
		pdfmake.addFont('MyFont', { normal: ARABIC, bold: ARABIC_BOLD }, { arabic: true });

		assert.deepEqual(getFontNames(await render('text')), ['Roboto-Regular']);
		assert.deepEqual(getFontNames(await render('نص')), ['Cairo-Regular']);
		assert.deepEqual(getFontNames(await render({ ol: [{ text: 'نص', bold: true }] })), ['Cairo-Bold', 'Cairo-Regular']);

		const withHeader = await pdfmake.createPdf({ content: 'text', header: 'نص', watermark: 'نص', compress: false }).getBuffer();
		assert.deepEqual(getFontNames(withHeader), ['Cairo-Regular', 'Roboto-Regular']);

		pdfmake.setArabicFont(null);
		assert.deepEqual(getFontNames(await render('نص')), ['Roboto-Medium']);
	});

	it('should report an Arabic font which is not defined', function () {
		pdfmake.setArabicFont('Missing');
		assert.throws(() => pdfmake.createPdf({ content: 'text' }), /Arabic font 'Missing' is not defined/);
	});

	it('should not let the name of a font add objects to the PDF', async function () {
		const TTFFont = Object.getPrototypeOf(fontkit.openSync(ARABIC));
		sinon.stub(TTFFont, 'postscriptName').get(() => 'Evil>>\nendobj\n99 0 obj\n<</S/JavaScript/JS(alert)>>');

		pdfmake.addFont('MyFont', ARABIC);
		const pdf = await render({ text: 'text', font: 'MyFont' });

		assert.equal(pdf.includes('/JavaScript'), false);
		assert.deepEqual(getFontNames(pdf), ['Evil___endobj_99_0_obj____S_JavaScript_JS_alert___']);
	});
});
