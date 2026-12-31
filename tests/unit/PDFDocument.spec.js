'use strict';

var assert = require('assert');

var PDFDocument = require('../../js/PDFDocument').default;

describe('PDFDocument', function () {
	var pdfDocument;

	beforeEach(function () {
		var fontDefinitions = {
			Roboto: {
				normal: 'tests/fonts/Roboto-Regular.ttf',
				bold: 'tests/fonts/Roboto-Medium.ttf',
				italics: 'tests/fonts/Roboto-Italic.ttf',
				bolditalics: 'tests/fonts/Roboto-MediumItalic.ttf'
			}
		};
		pdfDocument = new PDFDocument(fontDefinitions);
	});

	describe('provideFont', function () {

		it('throws error when given font not present', function () {
			assert.throws(function () {
				pdfDocument.provideFont('Arial', true, false);
			}, function (error) {
				assert.equal(error.message, `Font 'Arial' in style 'bold' is not defined in the font section of the document definition.`);
				return true;
			});
		});

		it('should provide normal Roboto font', function () {
			var result = pdfDocument.provideFont('Roboto', false, false);
			assert.equal(result.font.postscriptName, 'Roboto-Regular');
		});

		it('should provide bold Roboto font', function () {
			var result = pdfDocument.provideFont('Roboto', true, false);
			assert.equal(result.font.postscriptName, 'Roboto-Medium');
		});

		it('should provide italics Roboto font', function () {
			var result = pdfDocument.provideFont('Roboto', false, true);
			assert.equal(result.font.postscriptName, 'Roboto-Italic');
		});

		it('should provide bold and italics Roboto font', function () {
			var result = pdfDocument.provideFont('Roboto', true, true);
			assert.equal(result.font.postscriptName, 'Roboto-MediumItalic');
		});

	});

	describe('provideImage', function () {

		// TODO

	});

	describe('link', function () {
		const getUrl = url => {
			pdfDocument.addPage();
			pdfDocument.link(0, 0, 10, 10, url);
			return pdfDocument.page.annotations.at(-1).data.A.data.URI.toString();
		};

		it('should keep ASCII URL', function () {
			assert.equal(getUrl('https://example.com/a?b=c d'), 'https://example.com/a?b=c d');
		});

		it('should encode Arabic URL', function () {
			assert.equal(getUrl('https://example.com/سلام?q=%20'), 'https://example.com/%D8%B3%D9%84%D8%A7%D9%85?q=%20');
			assert.equal(getUrl('ملف.pdf'), '%D9%85%D9%84%D9%81.pdf');
		});
	});
});
