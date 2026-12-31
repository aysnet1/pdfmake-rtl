var pdfmake = require('../js/index'); // only during development, otherwise use the following line
//var pdfmake = require('pdfmake-rtl');

var path = require('path');

pdfmake.addFonts(require('../fonts/Roboto'));
pdfmake.addFonts(require('../fonts/Cairo'));

pdfmake.setUrlAccessPolicy(() => false);
pdfmake.setLocalAccessPolicy(file => path.resolve(file).startsWith(path.resolve(__dirname, '../fonts') + path.sep));

var sums = [
	['الجمع', '3 + 5 = 8'],
	['الطرح', '12 - 4 = 8'],
	['الضرب', '(2 + 3) × 4 = 20'],
	['القسمة', '15 ÷ 3 = 5'],
	['المقارنة', '3 < 5'],
	['أعداد عشرية', '3,5 + 1,25 = 4,75'],
	['آلاف', '1 250,50 + 49,50 = 1 300'],
	['عدد سالب', '-2,5 + 4 = 1,5'],
	['كسور', '3/4 + 1/4 = 1'],
	['مجهول', '2x + 1 = 7'],
	['أرقام عربية', '٣٫٥ + ١٫٢٥ = ٤٫٧٥'],
	['تمرين', '7 + 6 = ....']
];

var docDefinition = {
	rtl: true,
	mathDirection: 'rtl', // for the whole document, the default is 'ltr'
	defaultStyle: { font: 'Cairo', fontSize: 13 },
	content: [
		{ text: 'اتجاه العمليات الحسابية', fontSize: 20, bold: true, alignment: 'center', margin: [0, 0, 0, 10] },
		{
			table: {
				headerRows: 1,
				widths: ['*', '*', '*'],
				body: [
					[{ text: 'النوع', bold: true }, { text: 'mathDirection: rtl', bold: true }, { text: 'mathDirection: ltr', bold: true }],
					...sums.map(([name, sum]) => [name, sum, { text: sum, mathDirection: 'ltr' }])
				]
			},
			layout: 'lightHorizontalLines'
		},
		{ text: 'داخل الجملة: ناتج 3 + 5 = 8 صحيح، وناتج -4 + 1 = -3 صحيح أيضا.', margin: [0, 15, 0, 0] },
		'لا يتغير: التاريخ 2026/12/31، الهاتف 71 234 567، الصفحات 10-15، من 10:30 إلى 12:00.',
		{ ol: ['4 + 9 = ....', '20 - 7 = ....', '6 × 8 = ....'], margin: [0, 10, 0, 0] }
	]
};

var now = new Date();

pdfmake.createPdf(docDefinition).write(path.join(__dirname, 'pdfs/math-direction.pdf')).then(() => {
	console.log(new Date() - now);
}, err => {
	console.error(err);
});
