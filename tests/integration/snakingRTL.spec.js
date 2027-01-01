import assert from 'node:assert';
import IntegrationTestHelper from './integrationTestHelper.js';

describe('Integration test: snaking columns from right to left', function () {
	const testHelper = new IntegrationTestHelper();
	const LEFT = 40;
	const WIDTH = 217.64; // of the content on the page A6
	const GAP = 10;

	const getLines = pages => pages.flatMap((page, index) => page.items
		.filter(item => item.type === 'line')
		.map(({ item }) => ({ text: item.inlines.map(inline => inline.text).join(''), page: index, x: item.x, y: item.y, maxWidth: item.maxWidth })));

	const near = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 0.01, `${message}: ${actual} should equal ${expected}`);

	const render = (rtl, widths, content, properties = {}) => getLines(testHelper.renderPages('A6', {
		content: [
			{
				rtl, snakingColumns: true, columnGap: GAP, ...properties,
				columns: widths.map((width, index) => index === 0 ? { width, ...content() } : { width, text: '' })
			},
			{ text: 'OUTSIDE', rtl: false }
		]
	}));

	const items = (count, text = 'item') => Array.from({ length: count }, (_, i) => ({ text: `${text}-${i}`, alignment: 'left' }));

	const contents = {
		'stack': () => ({ stack: items(70) }),
		'stack with margin': () => ({ stack: items(70), margin: [15, 0, 5, 0] }),
		'nested columns': () => ({ stack: items(70).map((item, i) => ({ columns: [{ ...item, width: 40 }, { text: `price-${i}`, alignment: 'left' }] })) }),
		'unbreakable blocks': () => ({ stack: items(30).map((item, i) => ({ unbreakable: true, stack: [item, { text: `second-${i}`, alignment: 'left' }, { text: `third-${i}`, alignment: 'left' }] })) }),
		'table with a repeated header': () => ({ rtl: false, table: { headerRows: 1, widths: ['*'], body: [[{ text: 'header', alignment: 'left' }], ...items(60).map(item => [item])] } })
	};

	[[103.82, 103.82], [90, 117.64], [50, 60, 87.64]].forEach(widths => {
		Object.entries(contents).forEach(([name, content]) => {
			it(`mirrors positions of columns ${widths.join(', ')}: ${name}`, () => {
				const ltr = render(false, widths, content);
				const rtl = render(true, widths, content);

				assert.ok(ltr[ltr.length - 1].page > 0, 'content has more pages');
				assert.deepEqual(rtl.map(({ text, page, y }) => ({ text, page, y })), ltr.map(({ text, page, y }) => ({ text, page, y })));

				ltr.forEach((line, index) => {
					let expected = line.x;
					if (line.text !== 'OUTSIDE') {
						const column = widths.findIndex((width, i) => line.x < LEFT + widths.slice(0, i + 1).reduce((sum, w) => sum + w + GAP, 0));
						const start = LEFT + widths.slice(0, column).reduce((sum, width) => sum + width + GAP, 0);
						const rtlStart = LEFT + widths.slice(column + 1).reduce((sum, width) => sum + width + GAP, 0);
						expected = line.x - start + rtlStart;
					}
					near(rtl[index].x, expected, line.text);
					near(rtl[index].maxWidth, line.maxWidth, line.text);
				});
			});
		});
	});

	it('starts on the right without the property rtl, when the text is Arabic', () => {
		const lines = render(undefined, [103.82, 103.82], () => ({ stack: Array.from({ length: 40 }, () => 'نص عربي') }));

		assert.ok(lines[0].x > LEFT + WIDTH / 2);
	});

	it('starts on the left without the property rtl, when the text is Latin', () => {
		const lines = render(undefined, [103.82, 103.82], () => ({ stack: items(40) }));

		near(lines[0].x, LEFT, 'first line');
	});

	it('uses the property rtl of the parent', () => {
		const lines = getLines(testHelper.renderPages('A6', {
			content: { rtl: true, stack: [{ snakingColumns: true, columnGap: GAP, columns: [{ stack: items(40) }, { text: '' }] }] }
		}));

		assert.ok(lines[0].x > LEFT + WIDTH / 2);
	});

	it('does not use columns which do not fit on the page', () => {
		const lines = render(true, [100, 100, 100], () => ({ stack: items(70) }));

		assert.ok(lines.every(({ x }) => x >= LEFT - 0.01 && x + 100 <= LEFT + WIDTH));
		near(lines[0].x, LEFT + 110, 'first line');
	});

	it('uses all columns when margins of the content are wider', () => {
		const lines = render(true, [103.82, 103.82], () => ({ stack: items(20) }), { margin: [20, 0, -10, 0] });

		assert.ok(lines.every(({ page }) => page === 0));
	});
});
