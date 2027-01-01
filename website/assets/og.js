/* Picture for links to the site: node website/assets/og.js og.pdf, then pdftoppm -r 72 -png -singlefile og.pdf og */
const path = require('path');
const pdfMake = require('../../build/pdfmake.min.js');
const fs = require('fs');
const font = name => fs.readFileSync(path.join(__dirname, '../../build/fonts/Cairo', name));
pdfMake.addFonts({ Cairo: { normal: font('Cairo-Regular.ttf'), bold: font('Cairo-Bold.ttf') } });

const right = '#a0184a';
const left = '#1d4a8c';
pdfMake.createPdf({
	pageSize: { width: 1200, height: 630 },
	pageMargins: [80, 90, 80, 40],
	defaultStyle: { font: 'Cairo' },
	content: [
		{ text: 'pdfmake-rtl', fontSize: 84, bold: true, color: '#171a1f' },
		{ text: 'Arabic PDF files with JavaScript', fontSize: 40, color: '#55606c', margin: [0, 0, 0, 60] },
		{
			alignment: 'right',
			fontSize: 52,
			text: [
				{ text: 'اكتب', color: right }, ' ', { text: '12 + 5 = 17', color: left }, ' ', { text: 'في', color: right }, ' ',
				{ text: 'Node.js', color: left }, ' ', { text: 'ثم اطبع الصفحة', color: right }
			]
		}
	]
}).getBuffer().then(data => fs.writeFileSync(process.argv[2], data));
