import assert from 'node:assert';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import html from '../../../src/extensions/html/index-node.js';
import parseWithNode from '../../../src/extensions/html/parser-node.js';
import parseWithDom from '../../../src/extensions/html/parser-dom.js';
import { parseBorder, parseColor } from '../../../src/extensions/html/css.js';
import { render, createTools, createPNG } from './helpers.js';

describe('Extension: HTML', function () {
	const convert = (source, options = {}, tools = createTools()) => html(options).contentTypes.html(source, {}, tools).stack;
	const texts = node => {
		if (Array.isArray(node)) {
			return node.map(texts).join('');
		}
		return typeof node === 'object' ? texts(node.text ?? node.stack ?? node.ul ?? node.ol ?? (node.table ? node.table.body : '')) : String(node);
	};

	describe('text', function () {
		it('should collapse whitespace and keep line breaks', function () {
			const [node] = convert('<p>  one \n two <b> three</b> <br> four  </p>');

			assert.equal(texts(node), 'one two three\nfour');
		});

		it('should combine styles of nested elements', function () {
			const [{ text }] = convert('<p>a<b>b<i>c</i></b><span style="color: #f00; font-size: 20pt; background: yellow">d</span></p>');

			assert.equal(text[1].bold, true);
			assert.deepEqual([text[2].bold, text[2].italics], [true, true]);
			assert.deepEqual([text[3].color, text[3].fontSize, text[3].background], ['#f00', 20, 'yellow']);
			assert.equal(text[0].bold, undefined);
		});

		it('should keep direction of inline elements', function () {
			const [{ text, direction }] = convert('<p dir="rtl">مرحبا <span dir="ltr">12:30 - <b>14:00</b> <i dir="rtl">نص</i></span> نهاية</p>');

			assert.equal(direction, 'rtl');
			assert.deepEqual(text.filter(run => run.text.trim()).map(run => run.direction), [undefined, 'ltr', 'ltr', 'rtl', undefined]);

			const nodes = convert('<a dir="ltr"><p>نص</p><p dir="rtl">text</p></a>');
			assert.deepEqual(nodes.map(node => node.direction), ['ltr', 'rtl']);
			assert.equal(nodes[1].text[0].direction, undefined);
		});

		it('should read width of borders in pixels and points', function () {
			assert.equal(parseBorder('4px solid black').width, 3);
			assert.equal(parseBorder('4pt solid black').width, 4);
		});

		it('should decode entities', function () {
			assert.equal(texts(convert('<p>&lt;b&gt; &amp;amp; &#1575;</p>')), '<b> &amp; ا');
		});

		it('should read incomplete HTML', function () {
			assert.equal(convert('<p>a<p>b<ul><li>c<li>d</ul><b>e').length, 4);
		});

		it('should emphasize Arabic text with color, because it has no italics', function () {
			const [{ text }] = convert('<p><em>مهم</em> <em>word</em></p>');

			assert.equal(text[0].color, '#1f4e79');
			assert.equal(text[2].color, undefined);
		});

		it('should keep whitespace of preformatted text and its direction', function () {
			const [{ table }] = convert('<pre>\nif (a) {\n  b; // تعليق\n}\n</pre>');
			const [node] = table.body[0][0].stack;

			assert.equal(node.text, 'if (a) {\n  b; // تعليق\n}');
			assert.equal(node.direction, 'ltr');
		});

		it('should use styles of the application and of the node', function () {
			const { contentTypes } = html({ styles: { h1: { fontSize: 40 } }, color: '#112233' });
			const [heading] = contentTypes.html('<h1>a</h1>', { styles: { h1: { fontSize: 30 } } }, createTools()).stack;

			assert.equal(heading.text[0].fontSize, 30);
			assert.equal(heading.text[0].color, '#112233');
		});

		it('should keep other properties of the node', function () {
			const node = html().contentTypes.html('a', { margin: 5, alignment: 'center', color: 'red' }, createTools());

			assert.equal(node.margin, 5);
			assert.equal(node.alignment, 'center');
		});
	});

	describe('direction', function () {
		it('should be found for every table and list', function () {
			const nodes = convert('<ul><li>عنصر</li></ul><ul><li>item</li></ul><table><tr><td>عدد<td>1</table><table><tr><td>number<td>1</table>');

			assert.deepEqual(nodes.map(node => node.rtl), [true, false, true, false]);
		});

		it('should use the direction of the document for tables with numbers only', function () {
			const nodes = convert('<p>نتائج القسم</p><table><tr><td>1<td>2</table>');

			assert.equal(nodes[1].rtl, true);
		});

		it('should be the same for everything if it is set for the node or for the document', async function () {
			const source = '<p>text</p><table><tr><td>a<td>b</table><ul><li>c</ul>';
			for (const [node, docDefinition] of [[{ html: source, rtl: true }, {}], [{ html: source }, { rtl: true }]]) {
				const { lines } = await render([node], html(), docDefinition);
				const right = text => lines.find(line => line.text === text).right;

				assert.ok(right('text') > 550);
				assert.ok(right('a') > right('b') && right('a') > 540);
				assert.ok(right('c') > 530);
			}
		});

		it('should respect attribute dir', function () {
			assert.equal(convert('<table dir="ltr"><tr><td>عدد</table>')[0].rtl, false);
			assert.equal(convert('<div dir="rtl"><p>text</p></div>')[0].direction, 'rtl');
		});
	});

	describe('lists', function () {
		it('should convert nested lists, numbering and task lists', function () {
			const [list] = convert('<ol start="3" type="a"><li>a<ul><li>b</li></ul></li><li value="9">c</li><li><input type="checkbox" checked> d</li></ol>');

			assert.equal(list.start, 3);
			assert.equal(list.type, 'lower-alpha');
			assert.equal(list.ol[0].stack[1].ul.length, 1);
			assert.equal(list.ol[1].counter, 9);
			assert.equal(list.ol[2].listType, 'none');
			assert.ok(list.ol[2].text[0].svg);
		});

		it('should use Arabic letters as markers, also in nested lists', function () {
			const [list] = convert('<ol style="list-style-type: arabic-alpha"><li>سؤال<ol type="arabic-abjad"><li>جزء</ol></ol>');

			assert.equal(list.type, 'arabic-alpha');
			assert.equal(list.ol[0].stack[1].type, 'arabic-abjad');
		});
	});

	describe('tables', function () {
		const grid = source => convert(source)[0].table.body.map(row => row.map(cell => cell === '' ? '' : texts(cell)));

		it('should fill places under merged cells', function () {
			assert.deepEqual(grid('<table><tr><td rowspan="2">a<td colspan="2">b<tr><td>c<td>d</table>'), [['a', 'b', ''], ['', 'c', 'd']]);
		});

		it('should repair wrong spans and incomplete rows', function () {
			const [{ table }] = convert('<table><tr><td rowspan="9">a<td>b<tr><td>c<td>d<tr></table>');

			assert.equal(table.body[0][0].rowSpan, 3);
			assert.ok(table.body.every(row => row.length === 3));
		});

		it('should not let cells with colSpan cover cells with rowSpan', function () {
			assert.deepEqual(grid('<table><tr><td>a<td rowspan="2">b<tr><td colspan="2">c</table>'), [['a', 'b'], ['c', '']]);
		});

		it('should find header rows with and without thead', function () {
			assert.equal(convert('<table><thead><tr><th>a</thead><tr><td>b</table>')[0].table.headerRows, 1);
			assert.equal(convert('<table><tr><th rowspan=2>a<th>b<tr><th>c<tr><td>d<td>e</table>')[0].table.headerRows, 2);
			assert.equal(convert('<table><tr><th>a<td>b</table>')[0].table.headerRows, 0);
		});

		it('should give rows joined by rowSpan the same color', function () {
			const [{ table }] = convert('<table><tr><td>1<td>a<tr><td rowspan="2">2<td>b<tr><td>c<tr><td>3<td>d</table>');

			assert.deepEqual(table.body.map(row => row[1].fillColor), [undefined, '#f5f8fb', '#f5f8fb', undefined]);
		});

		it('should inherit alignment of cells from the row, the section, the table and its parents', function () {
			const alignments = source => {
				const node = convert(source)[0];
				return (node.table || node.stack[0].table).body.flat().map(cell => cell.alignment);
			};

			assert.deepEqual(alignments('<table style="text-align: center"><tr><td>a<td style="text-align: left">b</table>'), ['center', 'left']);
			assert.deepEqual(alignments('<table><tbody style="text-align: center"><tr><td>a<tr align="left"><td>b</table>'), ['center', 'left']);
			assert.deepEqual(alignments('<table style="text-align: left"><tbody align="center"><tr><td>a</table>'), ['center']);
			assert.deepEqual(alignments('<div style="text-align: center"><table><tr><td>a</table></div>'), ['center']);
			assert.deepEqual(alignments('<table style="text-align: left"><tr><th>a<td>b</table>'), ['left', 'left']);
			assert.deepEqual(alignments('<table align="center"><tr><th>a<td>b</table>'), ['center', undefined]); // position of the table
		});

		it('should place the table on the page', async function () {
			const position = source => convert(source)[0].tableAlignment;

			assert.equal(position('<table align="center"><tr><td>a</table>'), 'center');
			assert.equal(position('<table style="margin: 10px auto"><tr><td>a</table>'), 'center');
			assert.equal(position('<table style="margin-left: auto; margin-right: auto"><tr><td>a</table>'), 'center');
			assert.equal(position('<table style="margin: 0 10px 0 auto"><tr><td>a</table>'), undefined);

			const { lines } = await render([{ html: '<table align="center"><tr><td>a</table>' }], html());
			assert.ok(Math.abs((lines[0].x + lines[0].right) / 2 - 595.28 / 2) < 1);
		});

		it('should inherit vertical alignment, background and color of cells from the row and the section', function () {
			const cells = source => convert(source)[0].table.body.flat();

			assert.deepEqual(cells('<table><tr><td>a<td valign="top">b</table>').map(cell => cell.verticalAlignment), ['middle', undefined]);
			assert.deepEqual(cells('<table><tr style="vertical-align: bottom"><td>a<td valign="middle">b</table>').map(cell => cell.verticalAlignment), ['bottom', 'middle']);
			assert.deepEqual(cells('<table><tbody valign="top"><tr><td>a<tr valign="bottom"><td>b</table>').map(cell => cell.verticalAlignment), [undefined, 'bottom']);
			assert.deepEqual(cells('<table><tbody style="background: #ff0000"><tr><td>a<tr bgcolor="#00ff00"><td>b</table>').map(cell => cell.fillColor), ['#ff0000', '#00ff00']);
		});

		it('should use widths in percent only if they fit', function () {
			assert.deepEqual(convert('<table style="width: 100%"><tr><td style="width: 30%">a<td>b</table>')[0].table.widths, ['30%', '*']);
			assert.deepEqual(convert('<table><tr><td width="90%">a<td width="90%">b</table>')[0].table.widths, ['auto', 'auto']);
		});

		it('should place merged cells in the middle on every page', async function () {
			const table = '<table><tr><th rowspan="2">H<th>a<tr><th>b<tr><td rowspan="2">M<td>c<tr><td>d</table>';
			const { lines, pages } = await render([{ html: table }, { html: table, pageBreak: 'before' }], html());
			const shifts = pages.map(page => page.items.filter(item => item.type === 'beginVerticalAlignment' && item.item.cell.rowSpan)
				.map(({ item }) => Math.round(item.getViewHeight() - item.getNodeHeight())));

			assert.equal(lines.length, 12);
			assert.equal(shifts[0].length, 2);
			assert.ok(shifts[0].every(shift => shift > 0));
			assert.deepEqual(shifts[1], shifts[0]);
		});

		it('should not leave drawing states open when a row moves to the next page', async function () {
			const rows = Array.from({ length: 120 }, (_, index) => `<tr><td>${index}<td>${'word '.repeat(index % 7 * 10)}`).join('');
			const { pdf, pages } = await render([{ html: `<table>${rows}</table>` }], html());

			assert.ok(pages.length > 2);
			pdf.split('endstream').filter(stream => /\bBT\b/.test(stream)).forEach(stream => {
				let depth = 0;
				stream.split(/\s+/).forEach(operator => {
					depth += operator === 'q' ? 1 : operator === 'Q' ? -1 : 0;
					assert.ok(depth >= 0);
				});
				assert.equal(depth, 0);
			});
		});
	});

	describe('pages', function () {
		it('should not leave a heading at the bottom of a page', async function () {
			const contents = [
				`<p>${'long text '.repeat(200)}</p>`,
				'<p>short</p>',
				`<table><tr><th>a<th>b${'<tr><td>1<td>2'.repeat(60)}</table>`,
				`<ul>${'<li>item'.repeat(60)}</ul>`
			];
			for (const content of contents) {
				for (let top = 600; top < 760; top += 23) {
					const { lines } = await render([{ text: '', margin: [0, top, 0, 0] }, { html: `<h2>Heading</h2>${content}` }], html());
					const heading = lines.find(line => line.text === 'Heading');

					assert.ok(lines.some(line => line.page === heading.page && line.y > heading.y + 5 && line.y < 800), `top ${top}: ${content.slice(0, 20)}`);
				}
			}
		});

		it('should not lose content which is higher than a page', async function () {
			const items = '<li>item'.repeat(150);
			const rows = '<tr><td>cell'.repeat(100);
			for (const source of [
				`<h2>a</h2><ul>${items}</ul>`,
				`<div style="break-inside: avoid"><ul>${items}</ul></div>`,
				`<table><thead>${rows}</thead>${rows}</table>`,
				`<table><thead><tr><th>a</thead><tr><td rowspan="100">b${rows}</table>`,
				`<h1 style="font-size: 100pt">${'word '.repeat(50)}</h1><p>b</p>`,
				`<div style="break-inside: avoid"><p style="font-size: 100pt">${'item '.repeat(50)}</p></div>`
			]) {
				const { lines } = await render([{ html: source }], html());
				const text = lines.map(line => line.text).join(' ');

				assert.equal((text.match(/item|cell|word/g) || []).length, source.match(/item|cell|word/g).length, source.slice(0, 40));
			}
		});

		it('should support page breaks of CSS', async function () {
			const { pages } = await render([{ html: '<p>a</p><h1 style="page-break-before: always">b</h1><p style="break-after: page">c</p><p>d</p>' }], html());

			assert.equal(pages.length, 3);
		});
	});

	describe('links', function () {
		it('should allow only web, mail and phone links', function () {
			const [{ text }] = convert('<p><a href="https://a.b/?c=1">1</a> <a href="mailto:a@b.c">2</a> <a href="java\nscript:x">3</a> <a href="file:///etc/passwd">4</a></p>');

			assert.deepEqual(text.map(({ link }) => link).filter(link => link), ['https://a.b/?c=1', 'mailto:a@b.c']);
		});

		it('should link to elements with id', async function () {
			const { pdf } = await render([{ html: '<p><a href="#x">go</a> <a href="#missing">no</a></p><h2 id="x">target</h2>' }, { html: '<p><a href="#x">go</a></p><p id="x">y</p>' }], html());

			assert.equal(pdf.match(/\/S \/GoTo/g).length, 2);
		});
	});

	describe('images', function () {
		it('should print images inside of the text and limit their size', function () {
			const [image] = convert(`<img src="${createPNG(2000, 1000)}">`);

			assert.deepEqual([image.width, image.height], [500, 250]);
		});

		it('should print small images in the middle of a sentence', async function () {
			const { lines, pdf } = await render([{ html: `<p>one <img width="16" src="${createPNG(4, 4)}"> two</p>` }], html());

			assert.equal(lines.length, 1);
			assert.ok(pdf.includes('/Subtype /Image'));
		});

		it('should ask the application for other images', function () {
			const [image] = convert('<img src="/logo.png">', { resolveImage: src => src === '/logo.png' ? createPNG(4, 4) : null });

			assert.ok(image.image.startsWith('data:image/png'));
			assert.equal(texts(convert('<img src="/other.png" alt="other">', { resolveImage: () => null })), 'other');
			assert.equal(convert('<img src="/etc/passwd">', { resolveImage: src => src }).length, 0);
		});

		it('should refuse images which are too large when they are unpacked', function () {
			assert.equal(convert(`<img src="${createPNG(65000, 65000, 10)}">`).length, 0);
			assert.equal(convert(`<img src="${createPNG(10, 10, 50000000)}">`).length, 0);
			assert.equal(convert('<img src="data:image/png;base64,iVBORw0KGgo=">').length, 0);
		});
	});

	describe('security', function () {
		it('should not read files or URLs, also without access policies', async function () {
			const requests = [];
			const server = http.createServer((request, response) => {
				requests.push(request.url);
				response.end();
			});
			await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
			const url = `http://127.0.0.1:${server.address().port}`;
			const file = path.join(os.tmpdir(), `pdfmake-rtl-${process.pid}.png`);
			fs.writeFileSync(file, Buffer.from(createPNG(4, 4).split(',')[1], 'base64'));

			try {
				for (const source of [
					`<img src="${file}"><img src="file://${file}"><img src="${url}/1">`,
					`<svg width="9" height="9"><image href="${file}"/><image xlink:href="${url}/2"/></svg>`,
					`<p style="background: url(${url}/3)">a</p><style>@import url(${url}/4)</style><link rel="stylesheet" href="${url}/5">`,
					`<iframe src="${url}/6"></iframe><object data="${url}/7"></object>`,
					`<p data-pdfmake='{"image":"${file}"}' image="${file}" attachment="${file}">a</p>`,
					`<img src='data:image/png;base64,"/><image href="${file}"/>'>`
				]) {
					const { pdf } = await render([{ html: source }], html());
					assert.ok(!pdf.includes('/Subtype /Image'), source);
				}
			} finally {
				server.close();
				fs.unlinkSync(file);
			}

			assert.deepEqual(requests, []);
		});

		it('should ignore scripts and forms', function () {
			assert.equal(texts(convert('<script>alert(1)</script><style>p{}</style><textarea>x</textarea><noscript>y</noscript>ok')), 'ok');
		});

		it('should limit size of the input', function () {
			assert.throws(() => convert('<div>'.repeat(100)), /maxDepth/);
			assert.throws(() => convert('<br>'.repeat(200), { maxElements: 100 }), /maxElements/);
			assert.throws(() => convert('a'.repeat(200), { maxLength: 100 }), /maxLength/);
			assert.throws(() => convert(`<table>${'<tr><td rowspan="60000" colspan="100">a'.repeat(1000)}</table>`), /maxElements|columns/);
			assert.throws(() => convert({ text: 'a' }), /String expected/);
		});

		it('should not take limits from the document definition', function () {
			assert.throws(() => html({ maxLength: 10 }).contentTypes.html('a'.repeat(20), { maxLength: 100 }, createTools()), /maxLength/);
		});

		it('should use only known colors', function () {
			assert.equal(parseColor('rgb(255, 0, 0)'), '#ff0000');
			assert.equal(parseColor('hsl(120, 100%, 50%)'), '#00ff00');
			assert.equal(parseColor('#12345678'), '#123456');
			assert.equal(parseColor('rgba(0, 0, 0, 0)'), null);
			assert.equal(parseColor('url(x)'), null);
			assert.equal(parseColor('constructor'), null);
		});
	});

	describe('parser of the browser', function () {
		// only the parts of DOM which the extension uses
		const element = (localName, attributes, ...children) => {
			const node = { nodeType: 1, localName: localName, attributes: Object.entries(attributes).map(([name, value]) => ({ name, value })) };
			const childNodes = children.map(child => typeof child === 'string' ? { nodeType: 3, data: child, firstChild: null } : child);
			childNodes.forEach((child, index) => Object.assign(child, { parentNode: node, nextSibling: childNodes[index + 1] || null }));
			return Object.assign(node, { firstChild: childNodes[0] || null });
		};
		const limits = { maxDepth: 60, maxElements: 100 };

		afterEach(function () {
			delete global.DOMParser;
		});

		it('should create the same tree', function () {
			global.DOMParser = class {
				parseFromString() {
					return { body: element('body', { dir: 'rtl' }, 'a', element('ul', {}, element('li', { class: 'x' }, 'b', element('b', {}, 'c')), { nodeType: 8 }, element('li', {})), element('script', {}, 'x'), 'd') };
				}
			};

			assert.deepEqual(
				parseWithDom('', limits),
				parseWithNode('<body dir="rtl">a<ul><li class="x">b<b>c</b></li><!-- --><li></li></ul><script>x</script>d</body>', limits)
			);
		});

		it('should explain what to do without DOMParser', function () {
			assert.throws(() => parseWithDom('', limits), /DOMParser is not available/);
		});
	});
});
