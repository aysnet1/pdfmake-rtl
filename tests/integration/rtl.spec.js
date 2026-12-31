import assert from 'node:assert';

import Printer from '../../src/Printer.js';
import Renderer from '../../src/Renderer.js';
import { splitByDirection, reorderLine, getVisualParts } from '../../src/bidi.js';
import bidiFactory from '../../src/3rd-party/bidi-js/bidi.js';
import { getTextDirection } from '../../src/rtlUtils.js';
import Roboto from '../../fonts/Roboto.js';
import Cairo from '../../fonts/Cairo.js';

describe('Integration test: right-to-left', function () {

	const ARABIC = /[\u0600-\u06FF]/;
	const reverse = text => Array.from(text).reverse().join('');

	/*
	 * Lines as a reader sees them: x is the left edge, right is the right edge and text is in order from left to right
	 */
	async function render(docDefinition, fonts = { ...Roboto, ...Cairo }) {
		let pages;
		const renderPages = Renderer.prototype.renderPages;
		Renderer.prototype.renderPages = function (result) {
			pages = result;
			return renderPages.call(this, result);
		};
		try {
			const pdf = await new Printer(fonts).createPdfKitDocument(docDefinition);
			pdf.end();
		} finally {
			Renderer.prototype.renderPages = renderPages;
		}

		return pages.flatMap((page, index) => page.items.filter(item => item.type === 'line').map(({ item: line }) => ({
			page: index + 1,
			x: line.x + Math.min(...line.inlines.map(inline => inline.x)),
			right: line.x + Math.max(...line.inlines.map(inline => inline.x + inline.width)),
			text: line.inlines.map(inline => ARABIC.test(inline.text) ? reverse(inline.text) : inline.text).join('').trim(),
			fonts: [...new Set(line.inlines.map(inline => inline.font.name))],
			inlines: line.inlines
		})));
	}

	const text = async (value, options = {}) => (await render({ content: [{ text: value, ...options }] }))[0].text;
	const texts = lines => lines.map(line => line.text);

	/*
	 * Arabic letters are easier to read in tests in logical order, so the expected line is a list of parts from left to right
	 */
	const visual = (...parts) => parts.map(part => /[\u0621-\u064A]/.test(part) ? reverse(part) : part).join('');

	const LEFT = 40;
	const RIGHT = 595.28 - 40;
	const assertPosition = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.1, `${actual} is not ${expected}`);
	const table = () => ({ table: { body: [['الاسم', 'القسم', 'العمر'], ['أحمد', 'تقنية', '30']] } });
	const reversedTable = [reverse('العمر'), reverse('القسم'), reverse('الاسم'), '30', reverse('تقنية'), reverse('أحمد')];
	const originalTable = [reverse('الاسم'), reverse('القسم'), reverse('العمر'), reverse('أحمد'), reverse('تقنية'), '30'];

	describe('numbers', function () {
		it('should keep order of Arabic and Persian digits', async function () {
			const lines = await render({ content: ['السنة ٢٠٢٦', 'السنة ۱۲۳۴', '٣١/١٢/٢٠٢٦'] });

			lines.forEach((line, index) => {
				const drawn = line.inlines.find(inline => /[\u0660-\u0669\u06F0-\u06F9]/.test(inline.text));
				const isReversedByFont = drawn.font.font.layout(drawn.text).direction === 'rtl';
				assert.strictEqual(isReversedByFont ? reverse(drawn.text) : drawn.text, ['٢٠٢٦', '۱۲۳۴', '٣١/١٢/٢٠٢٦'][index]);
			});
		});

		it('should keep order of digits next to letters', async function () {
			assert.strictEqual(await text('الثمن بـ50 دينار و2026'), visual('2026', 'و', 'دينار ', ' ', '50', 'بـ', 'الثمن ').replace(/ {2}/, ' '));
		});

		it('should keep space after number', async function () {
			assert.strictEqual(await text('المبلغ 1250 دينار'), visual('دينار', ' ', '1250', 'المبلغ '));
		});

		it('should write phone number, grouped number, negative number and percent from left to right', async function () {
			assert.strictEqual(await text('الهاتف +216 20 123 456'), visual('+216 20 123 456', 'الهاتف '));
			assert.strictEqual(await text('المبلغ 1 250 000 دينار'), visual('دينار', ' ', '1 250 000', 'المبلغ '));
			assert.strictEqual(await text('الحرارة -5'), visual('-5', 'الحرارة '));
			assert.strictEqual(await text('بنسبة بـ50%'), visual('50%', 'بـ', 'بنسبة '));
			assert.strictEqual(await text('النسبة 50%'), visual('50%', 'النسبة '));
		});

		it('should write maths from left to right', async function () {
			assert.strictEqual(await text('ناتج (5 + 3) × 2 = 16'), visual('(5 + 3) × 2 = 16', 'ناتج '));
			assert.strictEqual(await text('بـ5 + 3 = 8'), visual('5 + 3 = 8', 'بـ'));
			assert.strictEqual(await text('(راجع 5 + 3 = 8)'), visual('(', '5 + 3 = 8', 'راجع ', ')'));
			assert.strictEqual(await text('فاتورة Invoice #2026-001'), visual('Invoice #2026-001', 'فاتورة '));
			assert.strictEqual(await text('احسب 5 + 3 = ؟'), visual('5 + 3 = ؟', 'احسب '));
		});

		it('should respect direction of a part of the text', async function () {
			assert.strictEqual(await text(['ناتج ', { text: '5 + 3 = 8', direction: 'rtl' }]), visual('8 = 3 + 5', 'ناتج '));
		});
	});

	describe('mathDirection', function () {
		const math = (value, options = {}) => text(value, { mathDirection: 'rtl', ...options });

		it('should turn order of numbers and operators, but not the numbers', async function () {
			const expected = {
				'3 + 5 = 8': '8 = 5 + 3',
				'3+5=8': '8=5+3',
				'12 - 4 = 8': '8 = 4 - 12',
				'(2 + 3) × 4 = 20': '20 = 4 × (3 + 2)',
				'3,5 + 1.25 = 4,75': '4,75 = 1.25 + 3,5',
				'1 250,50 + 49,50 = 1 300': '1 300 = 49,50 + 1 250,50',
				'3/4 + 1/4 = 1': '1 = 1/4 + 3/4',
				'50% × 8 = 4': '4 = 8 × 50%',
				'3 < 5': '5 > 3',
				'3 x 4 = 12': '12 = 4 x 3',
				'2x² - 3 = 5': '5 = 3 - 2x²',
				'5 + 3 = ...': '... = 3 + 5',
				'5 + 3 =': '= 3 + 5'
			};
			for (const value in expected) {
				assert.strictEqual(await math(value), expected[value]);
				assert.strictEqual(await math(`ناتج ${value}`), visual(expected[value], 'ناتج '));
			}
		});

		it('should have the sign on the right of a negative number', async function () {
			assert.strictEqual(await math('-2,5 + 4 = 1,5'), '1,5 = 4 + 2,5-');
			assert.strictEqual(await math('4 + (-2,5) = 1,5'), '1,5 = (2,5-) + 4');
			assert.strictEqual(await math('الحرارة -5'), visual('5-', 'الحرارة '));
		});

		it('should not turn dates, phone numbers, ranges, times and scores', async function () {
			for (const value of ['2026/12/31', '2026/2027', '12-05-2026', '31 / 12 / 2026', '12 - 05 - 2026', '71 234 567', '+216 20 123 456', '10-15', '3-2', '1 250,50']) {
				assert.strictEqual(await math(`نص ${value}`), visual(value, 'نص '));
			}
			assert.strictEqual(await math('من 10:30 - 12:00'), visual('12:00 - 10:30', 'من '));
			assert.strictEqual(await math('The sum is 3 + 5 = 8'), 'The sum is 3 + 5 = 8');
		});

		it('should be ltr for Latin digits and rtl for Arabic digits by default', async function () {
			const sum = '٣٫٥ + ١٫٢٥ = ٤٫٧٥';
			assert.strictEqual(await text('ناتج 3 + 5 = 8'), visual('3 + 5 = 8', 'ناتج '));
			assert.strictEqual(await text('من 10:30 - 12:00'), visual('12:00 - 10:30', 'من '));
			const order = async options => (await render({ content: [{ text: sum, ...options }] }))[0].inlines.map(inline => inline.text).join('').replace(/[^=+]/g, '');
			assert.strictEqual(await order({}), '=+');
			assert.strictEqual(await order({ mathDirection: 'ltr' }), '+=');
			assert.strictEqual(await order({ direction: 'ltr' }), '+=');
		});

		it('should not turn a part of an equation with an Arabic variable', async function () {
			for (const mathDirection of [undefined, 'ltr', 'rtl']) {
				assert.strictEqual(await math('س + 3 = 7', { mathDirection }), visual('7', ' = ', '3', ' + ', 'س'));
				assert.strictEqual(await math('3 + س = 7', { mathDirection }), visual('7', ' = ', 'س', ' + ', '3'));
			}
		});

		it('should be a setting of the document, of a style or of a part of the text', async function () {
			const lines = await render({
				mathDirection: 'rtl',
				rtl: true,
				header: '1 + 1 = 2',
				styles: { science: { mathDirection: 'ltr' } },
				content: [
					'2 + 1 = 3',
					{ ol: ['3 + 1 = 4'] },
					{ table: { body: [['4 + 1 = 5']] } },
					{ text: '5 + 1 = 6', style: 'science' },
					{ text: ['6 + ', { text: '1', bold: true }, ' = 7'] },
					{ text: ['7 + 1 = 8 ', { text: '8 + 1 = 9', mathDirection: 'ltr' }] }
				]
			});
			const drawn = texts(lines);
			for (const expected of ['2 = 1 + 1', '3 = 1 + 2', '4 = 1 + 3', '5 = 1 + 4', '5 + 1 = 6', '7 = 1 + 6']) {
				assert.ok(drawn.includes(expected), `${expected} is not in ${drawn}`);
			}
			assertPosition(lines.find(line => line.text === '3 = 1 + 2').right, RIGHT);
			assert.ok(drawn.includes('8 + 1 = 9 8 = 1 + 7'), `${drawn}`);
		});
	});

	describe('brackets and punctuation', function () {
		it('should mirror brackets', async function () {
			assert.strictEqual(await text('نص (قوس) نهاية.'), visual('.', 'نهاية', ' ', '(', 'قوس', ')', 'نص '));
			assert.strictEqual(await text('المادة (3) والبند 2)'), visual('(', '2', 'والبند ', ' ', '(3)', 'المادة ').replace(/ {2}/, ' '));
		});

		it('should be the same as the reference algorithm', function () {
			const { getEmbeddingLevels, getReorderedString } = bidiFactory();
			const font = { font: { layout: value => ({ direction: ARABIC.test(value) ? 'rtl' : 'ltr' }) } };

			[
				'مرحبا (abc) نص', 'abc (مرحبا) def', 'نص [1] و {2}', 'a, ب. c', 'قال: "hello"، ثم', '٢٠٢٦ abc نص 12.5', 'نص A-12/B', 'x نص 3/4 نص y'
			].forEach(value => {
				const direction = getTextDirection(value);
				const inlines = splitByDirection([{ text: value }], null).map(inline => ({ ...inline, width: 1, font: font }));
				const line = { inlines: inlines, leadingCut: 0, trailingCut: 0 };
				reorderLine(line, 0, () => 1);

				assert.strictEqual(
					line.inlines.map(inline => ARABIC.test(inline.text) ? reverse(inline.text) : inline.text).join(''),
					getReorderedString(value, getEmbeddingLevels(value, direction))
				);
			});
		});
	});

	describe('direction of paragraph', function () {
		it('should be left-to-right for a Latin sentence with an Arabic word', async function () {
			const [line] = await render({ content: ['The word سلام means peace.'] });

			assert.strictEqual(line.text, visual('The word ', 'سلام', ' means peace.'));
			assertPosition(line.x, LEFT);
		});

		it('should be right-to-left if the text starts with Arabic', async function () {
			const [line] = await render({ content: ['استعمل pdfmake-rtl (version 3) مع React.'] });

			assert.strictEqual(line.text, visual('.', 'React', 'مع ', ' ', 'pdfmake-rtl (version 3)', 'استعمل ').replace(/ {2}/, ' '));
			assertPosition(line.right, RIGHT);
		});

		it('should be the same for all lines', async function () {
			const lines = await render({ content: ['السلام عليكم ' + 'only english words here '.repeat(12) + 'نهاية'] });

			assert.ok(lines.length > 2);
			lines.forEach(line => assertPosition(line.right, RIGHT));
		});

		it('should not take emoji and Hindi as right-to-left', async function () {
			const lines = await render({ content: ['Family \u{1F468}\u200D\u{1F469} here', '\u0915\u094D\u200D\u0937 hello'] });

			lines.forEach(line => assertPosition(line.x, LEFT));
		});

		it('should respect alignment', async function () {
			const lines = await render({
				content: [
					{ text: 'مرحبا بكم', alignment: 'left' },
					{ text: 'مرحبا بكم', rtl: false },
					{ text: 'Hello', rtl: true },
					{ text: 'نص طويل '.repeat(30), alignment: 'justify' }
				]
			});

			assertPosition(lines[0].x, LEFT);
			assertPosition(lines[1].x, LEFT);
			assertPosition(lines[2].right, RIGHT);
			assertPosition(lines[3].x + lines[3].inlines[0].trailingCut, LEFT);
			assertPosition(lines[3].right, RIGHT);
		});

		it('should not overflow the margins when the text is wrapped', async function () {
			const lines = await render({ content: ['هذا نص طويل '.repeat(40)] });

			lines.forEach(line => assert.ok(line.right < RIGHT + 0.1));
		});
	});

	describe('font', function () {
		it('should be Cairo for Arabic text in header and nested texts', async function () {
			const lines = await render({ header: 'مرحبا', content: ['Hi', { text: [{ text: 'مرحبا' }] }] });

			lines.filter(line => ARABIC.test(line.text)).forEach(line => assert.deepStrictEqual(line.fonts, ['Cairo-Regular']));
			assert.strictEqual(lines.length, 3);
		});

		it('should stay Roboto if Cairo is not available', async function () {
			const lines = await render({ content: ['مرحبا', { ol: ['نص'] }] }, Roboto);

			lines.forEach(line => assert.deepStrictEqual(line.fonts, ['Roboto-Regular']));
		});
	});

	describe('table', function () {
		it('should have the first column on the right', async function () {
			assert.deepStrictEqual(texts(await render({ content: [table()] })), reversedTable);
		});

		it('should be reversed only once', async function () {
			const docDefinition = { content: [table()] };
			await render(docDefinition);
			assert.deepStrictEqual(texts(await render(docDefinition)), reversedTable);

			const header = table();
			const lines = await render({ pageMargins: [40, 120, 40, 40], header: () => header, content: ['a', { text: 'b', pageBreak: 'before' }] });
			assert.deepStrictEqual(texts(lines.filter(line => line.page === 2 && line.text !== 'b')), reversedTable);

			assert.deepStrictEqual(texts(await render({ content: [{ rtl: true, stack: [table()] }] })), reversedTable);
			assert.deepStrictEqual(texts(await render({ content: [{ rtl: true, columns: [table()] }] })), reversedTable);

			const isBreakBefore = node => node.id === 'last' && node.pageNumbers[0] === 1; // creates the layout twice
			assert.deepStrictEqual(texts(await render({ content: [table(), { text: 'x', id: 'last' }], pageBreakBefore: isBreakBefore })), [...reversedTable, 'x']);
		});

		it('should be complete if the same object is used twice', async function () {
			const shared = table();
			const lines = await render({ content: [shared, shared] });

			assert.deepStrictEqual(texts(lines), [...reversedTable, ...reversedTable]);
		});

		it('should reverse rows added after the first use', async function () {
			const docDefinition = { content: [table()] };
			await render(docDefinition);
			docDefinition.content[0].table.body.push(['سارة', 'تسويق', '28']);

			assert.deepStrictEqual(texts(await render(docDefinition)).slice(-3), ['28', reverse('تسويق'), reverse('سارة')]);
		});

		it('should not be reversed with rtl: false', async function () {
			assert.deepStrictEqual(texts(await render({ content: [{ ...table(), rtl: false }] })), originalTable);
			assert.deepStrictEqual(texts(await render({ content: [{ rtl: false, stack: [table()] }] })), originalTable);
		});

		it('should support colSpan, rowSpan and widths', async function () {
			const lines = await render({
				content: [{
					table: {
						widths: [100, 50, 60],
						body: [
							[{ text: 'أ', rowSpan: 2 }, { text: 'ب', colSpan: 2 }, ''],
							['', 'ج', 'د']
						]
					}
				}]
			});
			const right = value => lines.find(line => line.text === value).right;

			assert.ok(right('أ') > right('ب'));
			assertPosition(right('ب'), right('ج'));
			assert.ok(right('ج') > right('د'));
			assert.ok(right('أ') - right('ج') > 100);
		});
	});

	describe('list', function () {
		it('should have markers on the right', async function () {
			const lines = await render({ content: [{ rtl: true, ol: ['one'] }, { ol: ['واحد'], separator: ['(', ')'] }] });

			assert.deepStrictEqual(texts(lines), ['one', '.1', reverse('واحد'), '(1)']);
			assert.ok(lines[1].x >= lines[0].right - 0.1);
			assert.ok(lines[3].x >= lines[2].right - 0.1);
			assertPosition(lines[1].right, RIGHT);
			assertPosition(lines[3].right, RIGHT);
		});

		it('should have direction of its items in a right-to-left table, nested list has direction of its parent', async function () {
			const [item, marker] = await render({ content: [{ table: { rtl: true, body: [[{ ol: ['one'] }]] } }] });
			assert.ok(marker.right <= item.x + 0.1);

			const lines = await render({ content: [{ ol: ['واحد', { ol: ['one'] }] }] });
			assert.deepStrictEqual(texts(lines).slice(2), ['one', '.1']);
		});

		it('should have markers on the left with rtl: false', async function () {
			const lines = await render({ content: [{ rtl: false, ol: ['واحد'] }] });

			assert.ok(lines[1].right <= lines[0].x + 0.1);
			assert.strictEqual(lines[1].text, '1.');
		});
	});

	describe('list with Arabic letters', function () {
		const markers = async list => {
			const lines = await render({ content: [list] });
			return texts(lines).filter((text, index) => index % 2 === 1);
		};
		const items = count => Array(count).fill('بند');

		it('should use the alphabet', async function () {
			const result = await markers({ type: 'arabic-alpha', ol: items(30) });
			assert.strictEqual(result.slice(0, 28).map(text => reverse(text.replace(/[. ]/g, ''))).map(reverse).join(' ').replace(/ـ/g, ''), 'أ ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي');
			assert.deepStrictEqual(result.slice(28), ['.أأ', '.بأ']);
		});

		it('should use the order abjad', async function () {
			const result = await markers({ type: 'arabic-abjad', ol: items(28) });
			assert.strictEqual(result.map(text => text.replace(/[. ـ]/g, '')).join(' '), 'أ ب ج د ه و ز ح ط ي ك ل م ن س ع ف ص ق ر ش ت ث خ ذ ض ظ غ');
		});

		it('should support start, reversed, separator and listType of an item', async function () {
			assert.deepStrictEqual(await markers({ type: 'arabic-alpha', start: 3, ol: items(2) }), ['.ت', '.ث']);
			assert.deepStrictEqual(await markers({ type: 'arabic-abjad', reversed: true, ol: items(3) }), ['.ج', '.ب', '.أ']);
			assert.deepStrictEqual(await markers({ ol: [{ text: 'بند', listType: 'arabic-alpha' }, 'بند'] }), ['.أ', '.2']);
		});

		it('should have the marker on the left of left-to-right items', async function () {
			const lines = await render({ content: [{ type: 'arabic-alpha', ol: ['one', 'two'] }] });
			assertPosition(lines[1].x, LEFT);
			assert.deepStrictEqual(texts(lines), ['one', 'أ.', 'two', 'ب.']);
		});
	});

	describe('document', function () {
		it('should be whole right-to-left with rtl: true', async function () {
			const lines = await render({ rtl: true, header: 'Header', content: ['Hello', { table: { body: [['a', 'b']] } }, { ol: ['one'] }] });
			const line = value => lines.find(item => item.text === value);

			assertPosition(line('Hello').right, RIGHT);
			assertPosition(line('Header').right, RIGHT + 40);
			assert.ok(line('a').x > line('b').right);
			assertPosition(line('.1').right, RIGHT);
		});

		it('should be whole left-to-right with rtl: false, but text keeps its order', async function () {
			const lines = await render({ rtl: false, content: ['مرحبا 1', table()] });

			assert.strictEqual(lines[0].text, visual('1', 'مرحبا '));
			assertPosition(lines[0].x, LEFT);
			assert.deepStrictEqual(texts(lines).slice(1), originalTable);
		});

		it('should respect rtl of nodes', async function () {
			const lines = await render({ rtl: true, content: [{ rtl: false, stack: [table()] }] });

			assert.deepStrictEqual(texts(lines), originalTable);
		});
	});

	describe('other', function () {
		it('should support the same array in more lists, stacks and columns', async function () {
			const items = ['a', 'b'];

			assert.deepStrictEqual(texts(await render({ content: [{ ul: items }, { ol: items }] })), ['a', 'b', 'a', '1.', 'b', '2.']);
			assert.deepStrictEqual(texts(await render({ content: [{ stack: items }, { columns: items }, { stack: items }] })), ['a', 'b', 'a', 'b', 'a', 'b']);
		});

		it('should support document which starts with section', async function () {
			assert.deepStrictEqual(texts(await render({ content: [{ section: ['abc'] }, { section: ['def'] }] })), ['abc', 'def']);
		});

		it('should have page numbers of table of contents on the left', async function () {
			const lines = await render({ content: [{ toc: {} }, { text: 'الفصل الأول', tocItem: true, pageBreak: 'before' }] });

			assert.strictEqual(lines[0].text, '2');
			assertPosition(lines[0].x, LEFT);
			assertPosition(lines[1].right, RIGHT);
		});

		it('should order parts of watermark', function () {
			assert.deepStrictEqual(getVisualParts('نسخة 2026 سرية'), ['سرية', ' ', '2026', 'نسخة ']);
		});
	});

});
