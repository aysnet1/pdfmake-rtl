'use strict';

var assert = require('assert');
var sizes = require('../../js/standardPageSizes').default;

var integrationTestHelper = require('./integrationTestHelper');

describe('Integration test: tables', function () {

	var testHelper = new integrationTestHelper();

	function getColumnText(lines, options) {
		return lines[options.cell].item.inlines.map(inline => inline.text).join('');
	}

	function getCells(pages, options) {
		return pages[options.pageNumber].items.filter(node => node.type === 'line');
	}

	var TABLE_PADDING_X = 4;
	var TABLE_PADDING_Y = 2;

	var TABLE_BORDER_STRENGTH = 1;
	var TABLE_LINE_HEIGHT = 2 * TABLE_PADDING_X + testHelper.LINE_HEIGHT;

	var startX = testHelper.MARGINS.left + TABLE_PADDING_X + TABLE_BORDER_STRENGTH;
	var startY = testHelper.MARGINS.top + TABLE_PADDING_Y + TABLE_BORDER_STRENGTH;

	it('renders a simple table', function () {
		var dd = {
			content: {
				table: {
					body: [
						['Column 1', 'Column 2'],
						['Value 1', 'Value 2']
					]
				}
			}
		};

		var pages = testHelper.renderPages('A6', dd);
		var lines = getCells(pages, { pageNumber: 0 });

		assert.equal(pages.length, 1);
		assert.equal(lines.length, 4);

		var firstColumnSpacing = startX + (TABLE_PADDING_X) * 2 + TABLE_BORDER_STRENGTH * 1 + lines[0].item.maxWidth;

		assert.deepEqual(lines.map(node => node.item).map(item => item.x), [
			startX, firstColumnSpacing,
			startX, firstColumnSpacing]);

		assert.deepEqual(lines.map(node => node.item).map(item => item.y), [
			startY, startY,
			testHelper.MARGINS.top + TABLE_LINE_HEIGHT, testHelper.MARGINS.top + TABLE_LINE_HEIGHT
		]);

		assert.deepEqual(getColumnText(lines, { cell: 0 }), 'Column 1');
		assert.deepEqual(getColumnText(lines, { cell: 1 }), 'Column 2');

		assert.deepEqual(getColumnText(lines, { cell: 2 }), 'Value 1');
		assert.deepEqual(getColumnText(lines, { cell: 3 }), 'Value 2');
	});

	it('renders a table with nested list', function () {
		var dd = {
			content: {
				table: {
					body: [
						['Column 1'],
						[
							{ ul: ['item 1', 'item 2'] }
						]
					]
				}
			}
		};

		var pages = testHelper.renderPages('A6', dd);
		var lines = getCells(pages, { pageNumber: 0 });

		assert.equal(pages.length, 1);
		assert.equal(lines.length, 3);

		var bulletSpacing = testHelper.getWidthOfString(testHelper.DEFAULT_BULLET_SPACER);

		assert.deepEqual(lines.map(node => node.item).map(item => item.x), [
			startX,
			startX + bulletSpacing,
			startX + bulletSpacing
		]);

		assert.deepEqual(lines.map(node => node.item).map(item => item.y), [
			startY,
			testHelper.MARGINS.top + TABLE_LINE_HEIGHT,
			testHelper.MARGINS.top + TABLE_LINE_HEIGHT + testHelper.LINE_HEIGHT
		]);

		assert.deepEqual(getColumnText(lines, { cell: 0 }), 'Column 1');
		assert.deepEqual(getColumnText(lines, { cell: 1 }), 'item 1');
		assert.deepEqual(getColumnText(lines, { cell: 2 }), 'item 2');
	});

	it('renders a table with nested table', function () {
		var dd = {
			content: {
				table: {
					body: [
						['Column 1', 'Column 2'],
						[
							{
								table: {
									body: [
										['C1', 'C2']
									]
								}
							},
							'Some Value'
						]
					]
				}
			}
		};

		var pages = testHelper.renderPages('A6', dd);
		var lines = getCells(pages, { pageNumber: 0 });

		assert.equal(pages.length, 1);
		assert.equal(lines.length, 5);

		var firstColumnSpacing = startX + TABLE_PADDING_X * 2 + TABLE_BORDER_STRENGTH + lines[0].item.maxWidth;

		var startSubTableX = (startX + TABLE_PADDING_X + TABLE_BORDER_STRENGTH);
		var firstSubColumnSpacing = startSubTableX + (TABLE_PADDING_X) * 2 + TABLE_BORDER_STRENGTH + lines[3].item.maxWidth;

		assert.deepEqual(lines.map(node => node.item).map(item => item.x), [
			startX,
			firstColumnSpacing,

			startSubTableX,
			firstSubColumnSpacing,

			firstColumnSpacing
		]);

		assert.deepEqual(lines.map(node => node.item).map(item => item.y), [
			startY,
			startY,

			testHelper.MARGINS.top + TABLE_LINE_HEIGHT + TABLE_PADDING_Y + TABLE_BORDER_STRENGTH,
			testHelper.MARGINS.top + TABLE_LINE_HEIGHT + TABLE_PADDING_Y + TABLE_BORDER_STRENGTH,

			testHelper.MARGINS.top + TABLE_LINE_HEIGHT
		]);

		assert.deepEqual(getColumnText(lines, { cell: 0 }), 'Column 1');
		assert.deepEqual(getColumnText(lines, { cell: 1 }), 'Column 2');

		assert.deepEqual(getColumnText(lines, { cell: 2 }), 'C1');
		assert.deepEqual(getColumnText(lines, { cell: 3 }), 'C2');

		assert.deepEqual(getColumnText(lines, { cell: 4 }), 'Some Value');
	});

	it('renders a simple table with star width', function () {
		var definedWidth = 25;
		var dd = {
			content: {
				table: {
					widths: [definedWidth, '*'],
					body: [
						['C1', 'C2']
					]
				}
			}
		};

		var pages = testHelper.renderPages('A6', dd);
		var lines = getCells(pages, { pageNumber: 0 });

		assert.equal(pages.length, 1);
		assert.equal(lines.length, 2);

		var firstColumnSpacing = startX + TABLE_PADDING_X * 2 + TABLE_BORDER_STRENGTH + definedWidth;

		assert.deepEqual(lines.map(node => node.item).map(item => item.x), [
			startX,
			firstColumnSpacing
		]);

		assert.deepEqual(lines.map(node => node.item).map(item => item.y), [
			startY,
			startY
		]);

		assert.deepEqual(getColumnText(lines, { cell: 0 }), 'C1');
		assert.deepEqual(getColumnText(lines, { cell: 1 }), 'C2');

		var starWidth = sizes.A6[0] - (testHelper.MARGINS.left + testHelper.MARGINS.right) - definedWidth - 4 * TABLE_PADDING_X - 3 * TABLE_BORDER_STRENGTH;
		assert.equal(lines[1].item.maxWidth, starWidth);
	});

	it('renders a simple table with auto width', function () {
		var definedWidth = 25;
		var dd = {
			content: {
				table: {
					widths: [definedWidth, 'auto'],
					body: [
						['C1', 'Column 2']
					]
				}
			}
		};

		var pages = testHelper.renderPages('A6', dd);
		var lines = getCells(pages, { pageNumber: 0 });

		assert.equal(pages.length, 1);
		assert.equal(lines.length, 2);

		var firstColumnSpacing = startX + TABLE_PADDING_X * 2 + TABLE_BORDER_STRENGTH + definedWidth;

		assert.deepEqual(lines.map(node => node.item).map(item => item.x), [
			startX,
			firstColumnSpacing
		]);

		assert.deepEqual(lines.map(node => node.item).map(item => item.y), [
			startY,
			startY
		]);

		assert.deepEqual(getColumnText(lines, { cell: 0 }), 'C1');
		assert.deepEqual(getColumnText(lines, { cell: 1 }), 'Column 2');

		var autoWidth = testHelper.getWidthOfString('Column 2');
		assert.equal(lines[1].item.maxWidth, autoWidth);
	});

	it('renders a simple table with colspan', function () {
		var dd = {
			content: {
				table: {
					body: [
						[{ text: 'Column 1 with colspan 2', colSpan: 2 }, { text: 'is not rendered at all' }, { text: 'Column 2' }]
					]
				}
			}
		};

		var pages = testHelper.renderPages('A6', dd);
		var lines = getCells(pages, { pageNumber: 0 });

		assert.equal(pages.length, 1);
		assert.equal(lines.length, 2);

		assert.deepEqual(lines.map(node => node.item).map(item => item.x)[0], startX);
		assert.deepEqual(lines.map(node => node.item).map(item => item.y)[0], startY);

		assert.deepEqual(getColumnText(lines, { cell: 0 }), 'Column 1 with colspan 2');
		assert.deepEqual(getColumnText(lines, { cell: 1 }), 'Column 2');
	});

	it('renders a simple table with rowspan', function () {
		var dd = {
			content: {
				table: {
					body: [
						[{ text: 'Row 1 with rowspan 2', rowSpan: 2 }],
						[{ text: 'is not rendered at all' }],
						[{ text: 'Row 2' }]
					]
				}
			}
		};

		var pages = testHelper.renderPages('A6', dd);
		var lines = getCells(pages, { pageNumber: 0 });

		assert.equal(pages.length, 1);
		assert.equal(lines.length, 2);

		assert.deepEqual(lines.map(node => node.item).map(item => item.x)[0], startX);
		assert.deepEqual(lines.map(node => node.item).map(item => item.y)[0], startY);

		assert.deepEqual(getColumnText(lines, { cell: 0 }), 'Row 1 with rowspan 2');
		assert.deepEqual(getColumnText(lines, { cell: 1 }), 'Row 2');
	});

	it('should align cell with rowspan next to rows which are kept with header', function () {
		const getShift = table => {
			const body = [
				['header', 'header'],
				[{ text: 'span', rowSpan: 3, verticalAlignment: 'middle' }, 'row'],
				['', 'row'],
				['', 'row'],
				['text', 'row']
			];
			const pages = testHelper.renderPages('A6', { content: ['text', { table: { headerRows: 1, body, ...table } }] });
			const { item } = pages[0].items.find(node => node.type === 'beginVerticalAlignment');
			return item.getViewHeight() - item.getNodeHeight();
		};

		const expected = getShift({});
		assert(expected > 2 * testHelper.LINE_HEIGHT);
		assert(Math.abs(getShift({ keepWithHeaderRows: 1 }) - expected) < 1, `${getShift({ keepWithHeaderRows: 1 })} is not ${expected}`);
	});

	describe('vertical alignment of a row which moves to the next page', function () {
		const lines = count => Array(count).fill('line').join('\n');

		// position of the aligned text and of the other cell on the second page
		const getPositions = (cell, table = {}, isFirst = true) => {
			const row = isFirst ? [cell, lines(5)] : [lines(5), cell];
			const pages = testHelper.renderPages('A6', { content: [{ text: ' ', margin: [0, 319, 0, 0] }, { table: { body: [row, ['end', 'end']], ...table } }] });
			assert.equal(pages.length, 2);

			const items = pages[1].items;
			const begin = items.findIndex(node => node.type === 'beginVerticalAlignment');
			const end = items.findIndex(node => node.type === 'endVerticalAlignment');
			assert(begin >= 0 && end > begin, 'alignment does not begin and end on the page of the text');
			assert.equal(pages[0].items.some(node => node.type.includes('VerticalAlignment')), false);

			const { item } = items[begin];
			assert.equal(item.isCellContentMultiPage, false);
			const space = item.getViewHeight() - item.getNodeHeight();
			const shift = item.verticalAlignment === 'middle' ? space / 2 : space;
			const text = items.slice(begin, end).filter(node => node.type === 'line').map(node => node.item.y + shift);
			const other = items.filter((node, index) => node.type === 'line' && (index < begin || index > end)).map(node => node.item.y);
			return { text, other };
		};

		const assertEqual = (actual, expected) => assert(Math.abs(actual - expected) < 0.01, `${actual} is not ${expected}`);

		it('should put one line in the middle', function () {
			[true, false].forEach(isFirst => {
				const { text, other } = getPositions({ text: 'middle', verticalAlignment: 'middle' }, {}, isFirst);
				assertEqual(text[0], other[2]);
			});
		});

		it('should put more lines at the bottom', function () {
			const { text, other } = getPositions({ text: 'a\nb', verticalAlignment: 'bottom' });
			assertEqual(text[0], other[3]);
			assertEqual(text[1], other[4]);
		});

		it('should support unbreakable content', function () {
			const { text, other } = getPositions({ text: 'a\nb\nc', verticalAlignment: 'middle', unbreakable: true });
			assertEqual(text[0], other[1]);
			assertEqual(text[2], other[3]);
		});
	});

	describe('vertical alignment of a cell with rowSpan', function () {
		const lines = count => Array(count).fill('line').join('\n');

		// position of the aligned text and of the other column on the page of the aligned text
		const getPositions = (margin, table, content = {}) => {
			const body = [
				[{ text: 'span', rowSpan: 2, verticalAlignment: 'middle' }, lines(4)],
				['', lines(4)]
			];
			const pages = testHelper.renderPages('A6', { content: [{ text: ' ', margin: [0, margin, 0, 0] }, { table: { body, ...table }, ...content }] });
			const items = pages.at(-1).items.some(node => node.type === 'beginVerticalAlignment') ? pages.at(-1).items : pages.at(-2).items;
			const begin = items.findIndex(node => node.type === 'beginVerticalAlignment');
			const end = items.findIndex(node => node.type === 'endVerticalAlignment');
			assert(begin >= 0 && end > begin);

			const { item } = items[begin];
			const shift = (item.getViewHeight() - item.getNodeHeight()) / 2;
			return {
				pages: pages.length,
				text: items[begin + 1].item.y + shift,
				other: items.filter((node, index) => node.type === 'line' && index > end).map(node => node.item.y)
			};
		};

		it('should use both rows if rows are not broken', function () {
			[[0, {}], [320, {}], [0, { unbreakable: true }]].forEach(([margin, content]) => {
				const { text, other } = getPositions(margin, { dontBreakRows: true }, content);
				assert.equal(other.length, 8);
				const middle = (other[0] + other[7]) / 2;
				assert(Math.abs(text - middle) < 2, `${text} is not ${middle}`);
			});
		});

		it('should stay on the page if the next row is on another page', function () {
			const { pages, text, other } = getPositions(245, {});
			assert.equal(pages, 2);
			assert(text >= other[0] && text <= other.at(-1), `${text} is not between ${other[0]} and ${other.at(-1)}`);
		});
	});

});
