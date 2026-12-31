import assert from 'node:assert';
import markdown from '../../../src/extensions/markdown/index-node.js';
import latex from '../../../src/extensions/latex/index.js';
import { render, createTools } from './helpers.js';

describe('Extension: Markdown', function () {
	const convert = (source, options = {}, tools = createTools()) => markdown(options).contentTypes.markdown(source, {}, tools).stack;
	const withMath = () => createTools(latex().contentTypes);
	const runs = (source, tools) => convert(source, {}, tools)[0].text;

	it('should convert blocks', function () {
		const nodes = convert('# Title\n\ntext\n\n- a\n- b\n\n> quote\n\n```js\ncode\n```\n\n---\n\n| a | b |\n| --- | :---: |\n| 1 | 2 |');

		assert.equal(nodes.length, 7);
		assert.equal(nodes[0].stack[0].headlineLevel, 1);
		assert.equal(nodes[2].ul.length, 2);
		assert.equal(nodes[6].table.headerRows, 1);
		assert.equal(nodes[6].table.body[1][1].alignment, 'center');
	});

	it('should convert HTML inside of Markdown, and content type "html" too', function () {
		const [{ table }] = convert('<table><tr><td colspan="2">a</td></tr><tr><td>b</td><td>c</td></tr></table>');

		assert.equal(table.body[0][0].colSpan, 2);
		assert.equal(typeof markdown().contentTypes.html, 'function');
	});

	it('should read bold text next to punctuation, which is common in Arabic', function () {
		assert.equal(runs('**ملاحظة:**النص')[0].bold, true);
		assert.equal(runs('**ملاحظة:**النص')[0].text, 'ملاحظة:');
		assert.equal(runs('2 ** 3 ** 4').length, 1);
		assert.equal(runs('`**a**`')[0].text, '**a**');
		assert.equal(runs('**a `b*` c**')[1].background, '#eceff1');
	});

	it('should keep lines when option "breaks" is enabled', function () {
		assert.equal(convert('a\nb')[0].text[0].text, 'a b');
		assert.equal(convert('a\nb', { breaks: true })[0].text.map(({ text }) => text).join(''), 'a\nb');
	});

	it('should link to headings like GitHub', async function () {
		const { pdf } = await render([{ markdown: '[go](#الأهداف-العامة) [again](#الأهداف-العامة-1)\n\n## الأهداف العامة\n\na\n\n## الأهداف العامة\n\nb' }], markdown());

		assert.equal(pdf.match(/\/S \/GoTo/g).length, 2);
	});

	describe('maths', function () {
		it('should find formulas in text and on their own line', function () {
			assert.deepEqual(runs('العدد $x^2$ و \\(y\\) هنا', withMath()).filter(run => run.latex).map(run => run.latex), ['x^2', 'y']);

			const nodes = convert('text\n\n$$\n\\frac{1}{2}\n$$\n\n```math\na < b\n```', {}, withMath());
			assert.deepEqual(nodes.slice(1).map(node => [node.text[0].latex, node.text[0].display]), [['\\frac{1}{2}', true], ['a < b', true]]);
		});

		it('should not change prices, code and escaped signs', function () {
			['5$ or 10$', '$5 and $10', 'costs $5, not $10', '`$a$`', 'a \\$b\\$ c'].forEach(source => {
				assert.ok(runs(source, withMath()).every(run => run.latex === undefined), source);
			});
		});

		it('should not change text if the extension for LaTeX is not used', function () {
			assert.equal(runs('$x$')[0].text, '$x$');
		});

		it('should not read formulas again in text', function () {
			assert.equal(runs('a \\\\(x\\\\) b', withMath()).length, 1);
		});
	});

	describe('security', function () {
		it('should stop reading after the time limit', function () {
			const started = Date.now();

			assert.throws(() => convert('_a*'.repeat(20000), { maxTime: 200 }), /cannot be read in 200 ms, see option 'maxTime'$/);
			assert.ok(Date.now() - started < 2000);
		});

		it('should limit nested content', function () {
			assert.throws(() => convert(`${'> '.repeat(500)}a`), /maxDepth/);
		});

		it('should not read images from paths and URLs', function () {
			const nodes = convert('![one](/etc/passwd) ![two](http://127.0.0.1/a.png)');

			assert.deepEqual(nodes[0].text.map(({ text }) => text), ['one two']);
		});
	});

	it('should create PDF from Markdown in header and in a table cell', async function () {
		const { lines } = await render(
			[{ table: { body: [[{ markdown: '**a**' }, 'b']] } }],
			markdown(),
			{ header: { markdown: '*header*' }, footer: () => ({ markdown: 'footer' }) }
		);

		assert.deepEqual(lines.map(line => line.text).sort(), ['a', 'b', 'footer', 'header']);
	});

	it('should use Cairo as default font for Arabic text', async function () {
		const { lines } = await render([{ markdown: 'مرحبا **بك**' }], markdown());

		assert.deepEqual(lines[0].inlines.map(inline => inline.font.name.split('-')[0]), ['Cairo', 'Cairo', 'Cairo'].slice(0, lines[0].inlines.length));
		assert.equal(lines[0].inlines[0].fontSize, 14);
	});
});
