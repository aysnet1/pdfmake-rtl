import assert from 'node:assert';
import IntegrationTestHelper from './integrationTestHelper.js';

describe('Integration test: vertical alignment of moved rows', function () {
	const testHelper = new IntegrationTestHelper();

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

	it('should ignore height of a row which is not a number', function () {
		const getBottom = heights => {
			const pages = testHelper.renderPages('A6', { content: [{ table: { heights, body: [['a'], ['b'], ['c']] } }, 'end'] });
			return pages[0].items.filter(node => node.type === 'line').at(-1).item.y;
		};

		assert.equal(getBottom([20, '*', 20]), getBottom([20, undefined, 20]));
		assert.equal(getBottom([20, '30', 20]), getBottom([20, 30, 20]));
	});
});
