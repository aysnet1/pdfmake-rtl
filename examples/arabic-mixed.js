/*
 * Arabic text mixed with numbers, brackets, maths, punctuation and Latin text, in paragraphs, lists and tables.
 */
var pdfmake = require('../js/index'); // only during development, otherwise use the following line
//var pdfmake = require('pdfmake-rtl');

var fonts = {
	Cairo: {
		normal: 'examples/fonts/Cairo-Regular.ttf',
		bold: 'examples/fonts/Cairo-Bold.ttf',
		italics: 'examples/fonts/Cairo-Regular.ttf',
		bolditalics: 'examples/fonts/Cairo-Bold.ttf'
	}
};

pdfmake.addFonts(fonts);
pdfmake.setLocalAccessPolicy(function (path) {
	return /^examples[/\\]fonts[/\\]Cairo-(Regular|Bold)\.ttf$/.test(path);
});
pdfmake.setUrlAccessPolicy(function () {
	return false;
});

function head(text) {
	return { text: text, style: 'tableHeader' };
}

// the same object is used twice in the document
var sharedTable = {
	table: {
		body: [
			[head('الاسم'), head('القسم'), head('العمر')],
			['أحمد', 'التقنية (IT)', '30'],
			['Sara', 'التسويق', '٢٨']
		]
	}
};

var docDefinition = {
	pageSize: 'A4',
	pageMargins: [40, 50, 40, 45],
	header: { text: 'تقرير رقم (12) لسنة 2026 - pdfmake-rtl', margin: [40, 15, 40, 0], fontSize: 9, color: 'gray' },
	footer: function (currentPage, pageCount) {
		return { text: 'صفحة ' + currentPage + ' من ' + pageCount, alignment: 'center', fontSize: 9, color: 'gray' };
	},
	content: [
		{ text: '1. أرقام لاتينية وعربية وفارسية', style: 'header' },
		'السنة 2026، السنة ٢٠٢٦، السنة ۲۰۲۶',
		'الثمن بـ50 دينار و2026 و٢٠٢٦م',
		'المبلغ 1250 دينار، المبلغ 1 250 000 دينار، المبلغ 1.250,75 د.ت',
		'التاريخ 2026/12/31 أو 31-12-2026 أو ٣١/١٢/٢٠٢٦، الساعة 10:30',
		'الهاتف +216 20 123 456 والحرارة -5 درجات والنسبة 50%',

		{ text: '2. أقواس وعلامات , . "" : ؟ !', style: 'header' },
		'النتيجة (المجموع) ثم [ملاحظة] ثم {قيمة} و«اقتباس»',
		'قال: "مرحبا بكم"، ثم سكت. هل فهمت؟ نعم!',
		'أ, ب, ج. البند 1) والبند 2) والمادة (3)',
		'نص (قوس داخل (قوس) آخر) نهاية.',

		{ text: '3. رياضيات', style: 'header' },
		'ناتج 5 + 3 = 8 وناتج (5 + 3) × 2 = 16',
		'احسب: 12 - 4 = ؟ ثم 9 ÷ 3 = ..... ثم 2,5 + 1,5 = 4',
		'بالأرقام العربية: ٥ + ٣ = ٨',
		'العدد 7 > 3 والعدد 2 < 9',
		'5 + 3 = 8',

		{ text: '4. عربي مع لاتيني', style: 'header' },
		'استعمل مكتبة pdfmake-rtl (version 3.0) مع Node.js و React.',
		'البريد: contact@example.com والموقع https://example.com/page?id=12',
		'The Arabic word سلام means "peace" (2026).',
		'Le mot «سلام» veut dire paix, et مدرسة veut dire école.',
		{ text: ['كلمة ', { text: 'غامقة', bold: true }, ' ثم ', { text: 'Bold (2)', bold: true, color: 'blue' }, ' ثم ', { text: 'مسطّرة', decoration: 'underline' }, '.'] },

		{ text: '5. جدول فيه colSpan و rowSpan', style: 'header', pageBreak: 'before' },
		{
			table: {
				headerRows: 2,
				widths: ['*', 'auto', 'auto', 'auto', 'auto'],
				body: [
					[
						Object.assign(head('المنتج'), { rowSpan: 2 }),
						Object.assign(head('السعر (د.ت)'), { colSpan: 2, alignment: 'center' }), '',
						Object.assign(head('الكمية'), { rowSpan: 2 }),
						Object.assign(head('المجموع'), { rowSpan: 2 })
					],
					['', head('قبل %'), head('بعد %'), '', ''],
					['كراس 24x32 (Cahier)', '1.500', '1,350', '10', '13.500'],
					['قلم "BIC" أزرق', '0,800', '0,720', '٢٥', '18,000'],
					[{ text: 'توصيل +216 71 000 000', colSpan: 4 }, '', '', '', '7.000'],
					[{ text: 'المجموع: 13,5 + 18 + 7 = 38,5', colSpan: 4, bold: true }, '', '', '', { text: '38,500', bold: true }]
				]
			}
		},

		{ text: '6. جدول أوقات', style: 'header' },
		{
			table: {
				widths: ['auto', '*', '*', '*'],
				body: [
					[head('اليوم'), head('8:00 - 10:00'), head('10:00 - 12:00'), head('14:00 - 16:00')],
					[{ text: 'الإثنين', rowSpan: 2 }, 'رياضيات (قسم 7B)', { text: 'عربية + فرنسية', colSpan: 2, alignment: 'center' }, ''],
					['', 'Physique', 'إعلامية', { text: 'رياضة', rowSpan: 2 }],
					['الثلاثاء', { text: 'امتحان رقم 2 (ساعتان)', colSpan: 2, alignment: 'center' }, '', '']
				]
			}
		},

		{ text: '7. نفس الجدول مستعمل مرّتين', style: 'header' },
		{ columns: [sharedTable, sharedTable] },

		{ text: '8. جدول رياضيات', style: 'header' },
		{
			table: {
				body: [
					[head('العملية'), head('الناتج'), head('صحيح؟')],
					['5 + 3', '8', 'نعم'],
					['(4 + 6) × 2', '20', 'نعم'],
					['100 - 25%', '75', 'نعم، أي 75,00']
				]
			}
		},

		{ text: '9. قوائم', style: 'header', pageBreak: 'before' },
		{ ol: ['البند الأول (أ)', 'البند الثاني: 5 + 3 = 8', { ul: ['عنصر Latin', 'عنصر رقم ٢'] }, 'البند الثالث'] },
		{ ol: ['واحد', 'اثنان'], separator: ['(', ')'], margin: [0, 5, 0, 0] },

		{ text: '10. فقرة طويلة', style: 'header' },
		{
			text: 'هذه فقرة طويلة فيها أرقام مثل 2026 و٢٠٢٦ وكلمات لاتينية مثل JavaScript و (Node.js) وعلامات: فاصلة، نقطة. ثم "اقتباس" وثمن 1250 دينار، وعملية 5 + 3 = 8، حتى نرى كيف ينكسر السطر وأين يبدأ السطر الموالي عندما يكون النص مخلوطا بين العربية و English words in the middle ثم نرجع إلى العربية (بين قوسين) إلى نهاية الفقرة.',
			alignment: 'justify'
		},

		{ text: '11. جدول من اليسار إلى اليمين: rtl: false', style: 'header' },
		{ rtl: false, table: { body: [['1', 'الأول', 'First'], ['2', 'الثاني (2)', 'Second']] } },

		{ text: '12. محاذاة', style: 'header' },
		{ text: 'إلى اليسار (left)', alignment: 'left' },
		{ text: 'في الوسط (center)', alignment: 'center' },
		{ text: 'إلى اليمين (right)', alignment: 'right' }
	],
	styles: {
		header: { fontSize: 13, bold: true, color: '#1f4e79', margin: [0, 10, 0, 4] },
		tableHeader: { bold: true, fillColor: '#dbe7f3' }
	},
	defaultStyle: { font: 'Cairo', fontSize: 11 }
};

var now = new Date();

var pdf = pdfmake.createPdf(docDefinition);
pdf.write('examples/pdfs/arabic-mixed.pdf').then(function () {
	console.log(new Date() - now);
}, function (err) {
	console.error(err);
});
