import { createRequire } from 'node:module';
import assert from 'node:assert';

const require = createRequire(import.meta.url);

describe('Browser bundle', function () {
	['pdfmake.js', 'pdfmake.min.js'].forEach(file => {
		it(`should create PDF with ${file}`, async function () {
			const pdfmake = require(`../../build/${file}`);
			pdfmake.addVirtualFileSystem(require('../../build/vfs_fonts.js'));

			const pdf = await pdfmake.createPdf({
				content: [
					'text',
					'مرحبا',
					{ svg: '<svg width="99" height="40"><text x="5" y="20" font-family="Cairo">text</text></svg>' }
				]
			}).getBuffer();

			assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
			assert.ok(pdf.includes('+Cairo-Regular'));
		});
	});

	it('should create PDF with built extensions', async function () {
		const pdfmake = require('../../build/pdfmake.min.js');
		pdfmake.addVirtualFileSystem(require('../../build/vfs_fonts.js'));
		pdfmake.use(require('../../markdown')());
		pdfmake.use(require('../../latex')());

		const pdf = await pdfmake.createPdf({
			content: [{ markdown: '# مرحبا\n\n$\\text{نصف} = \\frac{1}{2}$' }, { html: '<table><tr><td>a</td></tr></table>' }]
		}).getBuffer();

		assert.ok(pdf.includes('+Cairo-Bold'));
	});

	it('should have extensions for browsers without parser of HTML', function () {
		['html', 'markdown'].forEach(name => {
			const extension = require(`../../build/extensions/${name}.js`);

			assert.throws(() => extension().contentTypes.html('<p>a</p>', {}, {}), /DOMParser is not available/);
			assert.ok(typeof require(`../../${name}`)().contentTypes.html === 'function');
		});
	});
});
