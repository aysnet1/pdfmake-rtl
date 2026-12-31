/*
 * Markdown, HTML and LaTeX in one document. Run it from the root: node examples/markdown-html-latex.js
 */
const pdfmake = require('../js/index');
const markdown = require('../markdown');
const latex = require('../latex');

pdfmake.addFonts(require('../fonts/Cairo'));
pdfmake.addFonts(require('../fonts/Roboto'));

pdfmake.use(markdown({ color: '#1f4e79' })); // adds { markdown } and { html }
pdfmake.use(latex()); // adds { latex }, and formulas between $...$ in Markdown

const lesson = `
# درس الرياضيات: جمع الكسور

**المستوى:** السنة الخامسة. **المدة:** 45 دقيقة (حصة واحدة).

## الأهداف

1. يقرأ المتعلم الكسر ويحدد البسط والمقام.
2. يجمع كسرين لهما نفس المقام، مثل $\\frac{1}{4} + \\frac{2}{4} = \\frac{3}{4}$ في وسط الجملة.
   - تمرين في مجموعات (4 تلاميذ)

- [x] تحضير الدرس
- [ ] طباعة التمارين من [صفحة القسم](https://example.com)

> **ملاحظة:** نبدأ دائما بمثال من الحياة اليومية، مثل قسمة "الخبزة" إلى 4 أجزاء.

## القاعدة

$$\\frac{a}{c} + \\frac{b}{c} = \\frac{a+b}{c}$$

$$\\text{مساحة المثلث} = \\frac{\\text{القاعدة} \\times \\text{الارتفاع}}{2}$$

## النتائج

| التلميذ | قبل | بعد | الحساب |
| --- | :---: | :---: | --- |
| أحمد | 11,5 | 15 | $15 - 11{,}5 = 3{,}5$ |
| سارة | 17 | 18,25 | $18{,}25 - 17 = 1{,}25$ |
| Yassine | 9 | 14 | $14 - 9 = 5$ |
`;

const report = `
<h1 style="text-align: center">بطاقة متابعة التلاميذ</h1>
<p style="text-align: center">القسم: <b>خامسة أ</b>، السنة الدراسية <span style="color: #c62828">2026/2027</span></p>

<table style="width: 100%; text-align: center">
	<caption>الجدول 1: نتائج الثلاثي الأول</caption>
	<tr><th rowspan="2">التلميذ</th><th colspan="2">الأعداد (من 20)</th><th rowspan="2" style="width: 40%">الملاحظة</th></tr>
	<tr><th>قبل</th><th>بعد</th></tr>
	<tr><td rowspan="2"><b>أحمد</b></td><td>11,5</td><td>15</td><td style="text-align: start">تحسّن واضح في الحساب</td></tr>
	<tr><td>12</td><td>16</td><td style="text-align: start">يواصل التمارين (مع 1 ومع 2)</td></tr>
	<tr><td><b>سارة</b></td><td>17</td><td>18,25</td><td style="text-align: start">ممتاز!</td></tr>
	<tr><td><b>زيد</b></td><td colspan="2" style="background: #ffe0b2">غائب</td><td style="text-align: start"><ul><li>يراجع الدرس 3</li><li>يعيد التقييم</li></ul></td></tr>
</table>

<div style="background: #e8f5e9; border: 1px solid #2e7d32">
	<h3 style="color: #2e7d32">الخطة العلاجية</h3>
	<ol>
		<li>قراءة نص المسألة <u>مرتين</u> قبل الحل.</li>
		<li>استعمال الوسائل المحسوسة: المعداد، القطع النقدية...</li>
	</ol>
</div>

<h3>التمرين</h3>
<ol style="list-style-type: arabic-alpha">
	<li>أحسب:
		<ol>
			<li>12 + 15</li>
			<li>18,25 - 17</li>
		</ol>
	</li>
	<li>أقارن العددين.</li>
</ol>

<blockquote>معدل القسم: (15 + 16 + 18,25) ÷ 3 = 16,42</blockquote>
`;

const english = `
## English works the same way

Direction is found for every paragraph, list and table. This one is left-to-right, with **bold**, *italics*, \`code\`, H<sub>2</sub>O and the formula $E = mc^2$.

| Formula | Meaning |
| --- | --- |
| $\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}$ | sum of the first $n$ numbers |
| $\\ce{2H2 + O2 -> 2H2O}$ | chemistry |

\`\`\`js
pdfmake.createPdf({ content: { markdown: '# Hello' } }).write('hello.pdf');
\`\`\`
`;

pdfmake.createPdf({
	pageMargins: [40, 45, 40, 50],
	footer: (page, pages) => ({ text: `${page} / ${pages}`, alignment: 'center', fontSize: 9, color: '#78909c' }),
	content: [
		{ markdown: lesson },
		{ html: report, pageBreak: 'before' },
		{ markdown: english, fontSize: 12, pageBreak: 'before' }
	]
}).write('examples/pdfs/markdown-html-latex.pdf').then(() => {
	console.log('done');
}, error => {
	console.error(error);
});
