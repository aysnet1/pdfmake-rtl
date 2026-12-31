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
});
