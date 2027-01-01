import assert from 'node:assert';
import latex from '../../../src/extensions/latex/index.js';
import { render, createTools } from './helpers.js';

describe('Extension: LaTeX', function () {
	const convert = (source, properties = {}, tools = { ...createTools(), isInline: true }) => latex().contentTypes.latex(source, properties, tools);

	it('should create SVG with dimensions relative to the font size', function () {
		const node = convert('\\frac{1}{2}');

		assert.ok(node.svg.startsWith('<svg'));
		assert.equal(node.unit, 'em');
		assert.ok(node.descent > 0.2 && node.descent < node.height);
	});

	it('should create a centered paragraph outside of text', function () {
		const node = convert('x', { margin: 5 }, createTools());

		assert.equal(node.alignment, 'center');
		assert.equal(node.margin, 5);
		assert.ok(node.text[0].svg);
	});

	it('should show source of a wrong formula', function () {
		['\\frac{1', '\\unknown', 'x'.repeat(6000)].forEach(source => {
			assert.equal(convert(source).text, source);
		});
	});

	it('should write Arabic words with a font of the document, in the right order', function () {
		const words = [...convert('\\text{مساحة المثلث}').svg.matchAll(/<text x="(\d+)"[^>]*>([^<]*)</g)].map(([, x, word]) => [Number(x), word]);

		assert.equal(words.length, 2);
		assert.equal(words.find(([, word]) => word === 'مساحة')[0] > words.find(([, word]) => word === 'المثلث')[0], true);
		assert.ok(convert('س + سرعة').svg.includes('>سرعة<'));
	});

	it('should write arrows of chemical equations', function () {
		assert.ok(convert('\\ce{2H2 + O2 -> 2H2O}').svg.includes('<path'));
		assert.ok(convert('\\ce{A ->[x] B}').svg);
	});

	it('should not define macros, load packages or create links', function () {
		['\\def\\a{b}', '\\newcommand{\\a}{b}', '\\let\\a\\b', '\\require{html}', '\\href{https://a.b}{x}', '\\style{color:red}{x}', '\\includegraphics{/a.png}'].forEach(source => {
			assert.equal(convert(source).svg, undefined, source);
		});
	});

	it('should not add elements from a color', function () {
		const { svg = '' } = convert('\\color{"/><image href="/a.png"/>}{y}');

		assert.ok(!svg.includes('<image'));
	});

	it('should put a formula on the baseline in the middle of a sentence', async function () {
		const { lines, pdf } = await render([{ text: ['قيمة ', { latex: '\\frac{a}{b}', color: 'red' }, ' هنا'] }], latex());
		const [line] = lines;
		const formula = line.inlines.find(inline => inline._svg);

		assert.equal(lines.length, 1);
		assert.ok(formula.x > 0 && formula.x + formula.width < line.right - line.x);
		assert.ok(formula.svg.includes('fill="red"'));
		assert.ok(pdf.includes(' c\n'));
	});

	it('should fit a long formula to the width of the page', async function () {
		const { lines } = await render([{ latex: 'a+'.repeat(100) + 'b' }], latex());

		assert.ok(lines[0].right - lines[0].x <= 515.3);
	});
});
