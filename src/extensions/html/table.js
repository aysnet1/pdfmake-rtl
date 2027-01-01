/*
 * Grid of HTML table. In pdfmake every row has the same number of cells, with empty cells under colSpan and rowSpan.
 */

const MAX_COLUMNS = 100;

const getSpan = (value, max) => {
	const span = parseInt(value, 10);

	return span > 1 ? Math.min(span, max) : 1;
};

const isRow = element => element.name === 'tr';

/**
 * @param {object} table
 * @returns {object} caption, columns (elements col), sections (rows and name of their section)
 */
const collectRows = table => {
	const result = { caption: null, columns: [], head: [], body: [], foot: [], sections: new Map() };

	const collect = (element, section) => element.children.forEach(child => {
		if (isRow(child)) {
			result[section].push(child);
			if (element !== table) {
				result.sections.set(child, element);
			}
		} else if (child.name === 'thead' || child.name === 'tfoot' || child.name === 'tbody') {
			collect(child, { thead: 'head', tfoot: 'foot', tbody: 'body' }[child.name]);
		} else if (child.name === 'caption') {
			result.caption = result.caption || child;
		} else if (child.name === 'colgroup') {
			collect(child, section);
		} else if (child.name === 'col') {
			for (let i = getSpan(child.attributes.span, MAX_COLUMNS); i > 0; i--) {
				result.columns.push(child);
			}
		} else if (child.name === 'td' || child.name === 'th') { // cell without a row
			const last = result[section][result[section].length - 1];
			if (last && last.isAnonymous) {
				last.children.push(child);
			} else {
				const row = { name: 'tr', attributes: {}, children: [child], isAnonymous: true };
				result[section].push(row);
				if (element !== table) {
					result.sections.set(row, element);
				}
			}
		}
	});
	collect(table, 'body');

	return result;
};

/**
 * @param {object} table element of the table
 * @param {number} maxCells
 * @returns {object} caption, columns, grid (rows of { element, row, section, colSpan, rowSpan }, or null for a covered or missing cell), headerRows
 */
export function readTable(table, maxCells) {
	const { caption, columns, head, body, foot, sections } = collectRows(table);
	const rows = [...head, ...body, ...foot];
	const grid = rows.map(() => []);
	let cells = 0;
	let width = 0;

	rows.forEach((row, rowIndex) => {
		let column = 0;
		row.children.filter(child => child.name === 'td' || child.name === 'th').forEach(element => {
			while (grid[rowIndex][column] !== undefined) {
				column++;
			}
			if (column >= MAX_COLUMNS) {
				throw new Error(`HTML table has more than ${MAX_COLUMNS} columns`);
			}

			// rowspan="0" is up to the last row
			const maxRowSpan = rows.length - rowIndex;
			const rowSpan = element.attributes.rowspan === '0' ? maxRowSpan : getSpan(element.attributes.rowspan, maxRowSpan);
			let colSpan = getSpan(element.attributes.colspan, MAX_COLUMNS - column);
			for (let i = 1; i < colSpan; i++) { // do not cover cells with rowSpan from previous rows
				if (grid[rowIndex][column + i] !== undefined) {
					colSpan = i;
				}
			}

			cells += rowSpan * colSpan;
			if (cells > maxCells) {
				throw new Error(`HTML table has more than ${maxCells} cells, see option 'maxElements'`);
			}
			for (let y = 0; y < rowSpan; y++) {
				for (let x = 0; x < colSpan; x++) {
					grid[rowIndex + y][column + x] = null;
				}
			}
			grid[rowIndex][column] = { element: element, row: row, section: sections.get(row) || null, colSpan: colSpan, rowSpan: rowSpan };
			width = Math.max(width, column + colSpan);
			column += colSpan;
		});
	});

	if (width * rows.length > maxCells) {
		throw new Error(`HTML table has more than ${maxCells} cells, see option 'maxElements'`);
	}

	const filled = grid.map(row => Array.from({ length: width }, (_, column) => row[column] || null));

	// without <thead>, the first rows with only <th> are the header
	let headerRows = head.length;
	if (headerRows === 0) {
		while (headerRows < rows.length && rows[headerRows].children.every(child => child.name !== 'td') && filled[headerRows].some(cell => cell)) {
			headerRows++;
		}
	}
	for (let row = 0; row < headerRows; row++) { // a cell cannot be only partly in the header
		filled[row].forEach(cell => {
			headerRows = cell ? Math.max(headerRows, row + cell.rowSpan) : headerRows;
		});
	}

	return { caption: caption, columns: columns, grid: filled, headerRows: headerRows < rows.length ? headerRows : 0 };
}

/**
 * Rows joined by a cell with rowSpan are in one group, so they have the same color
 *
 * @param {Array} grid
 * @param {number} headerRows
 * @returns {Array} index of the group for every row
 */
export function getRowGroups(grid, headerRows) {
	let group = -1;
	let end = 0;

	return grid.map((row, index) => {
		if (index < headerRows) {
			return -1;
		}
		if (index >= end) {
			group++;
			end = index + 1;
		}
		row.forEach(cell => {
			end = cell ? Math.max(end, index + cell.rowSpan) : end;
		});

		return group;
	});
}
