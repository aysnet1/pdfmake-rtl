import { isString, isNumber, isValue, isEmptyObject } from './helpers/variableType.js';
import { stringifyNode } from './helpers/node.js';
import { copyReversedState, isListRTL, isTableRTL, reverseTableColumns } from './rtlUtils.js';

// optional content types and files of the package which add them
const EXTENSIONS = { markdown: 'markdown', html: 'html', latex: 'latex' };

const convertValueToString = value => {
	if (isString(value)) {
		return value.replace(/\t/g, '    '); // expand tab as spaces
	} else if (isNumber(value) || typeof value === 'boolean') {
		return value.toString();
	} else if (!isValue(value) || isEmptyObject(value)) {
		return '';
	}

	// TODO: throw exception ?

	return value;
};

/**
 * Copy of the node without properties calculated by the library
 *
 * @param {any} value
 * @returns {any}
 */
const cloneNode = value => {
	if (Array.isArray(value)) {
		return copyReversedState(value, value.map(cloneNode));
	}
	if (value === null || typeof value !== 'object' || Object.getPrototypeOf(value) !== Object.prototype) {
		return value;
	}

	return Object.fromEntries(Object.entries(value)
		.filter(([key]) => !key.startsWith('_') && key !== 'positions')
		.map(([key, item]) => [key, cloneNode(item)]));
};

/**
 * The same array of items can be used by more nodes, each one needs items of its own
 *
 * @param {Array} items
 * @param {Set} processed
 * @returns {Array}
 */
const copySharedArray = (items, processed) => {
	if (processed.has(items)) {
		items = items.slice();
	}
	processed.add(items);
	return items;
};

class DocPreprocessor {
	/**
	 * @param {?boolean} rtl direction of the whole document, or null to detect it for every node
	 */
	constructor(rtl = null) {
		this.processedNodes = new Set();
		this.documentRTL = rtl;
		this.rtl = rtl;
		this.contentTypes = {};
		this.contentTypeTools = {};
		this.lastContentId = 0;
	}

	/**
	 * @param {object} contentTypes names of properties and functions which convert their value to a node
	 * @param {object} tools functions of the library available for the conversion
	 */
	registerContentTypes(contentTypes, tools = {}) {
		this.contentTypes = contentTypes;
		this.contentTypeTools = tools;
	}

	preprocessDocument(docStructure) {
		this.parentNode = null;
		this.tocs = [];
		this.nodeReferences = [];
		this.processedNodes = new Set();
		this.rtl = this.documentRTL; // property "rtl" of the closest parent node

		return this.preprocessNode(docStructure, true);
	}

	preprocessBlock(node) {
		this.parentNode = null;
		this.tocs = [];
		this.nodeReferences = [];
		this.processedNodes = new Set();
		this.rtl = this.documentRTL; // property "rtl" of the closest parent node
		return this.preprocessNode(node);
	}

	preprocessNode(node, isSectionAllowed = false) {
		// expand shortcuts and casting values
		if (Array.isArray(node)) {
			node = { stack: node };
		} else if (isString(node) || isNumber(node) || typeof node === 'boolean' || !isValue(node) || isEmptyObject(node)) { // text node defined as value
			node = { text: convertValueToString(node) };
		} else if ('text' in node) { // cast value in text property
			node.text = convertValueToString(node.text);
		}

		node = this.convertContentType(node);

		if (this.processedNodes.has(node)) { // the same object is used more times in the document
			node = cloneNode(node);
		}
		this.processedNodes.add(node);

		const parentRTL = this.rtl;
		if (typeof node.rtl === 'boolean') {
			this.rtl = node.rtl;
		}

		node = this.preprocessNodeByType(node, isSectionAllowed);

		this.rtl = parentRTL;

		return node;
	}

	/**
	 * Replaces node of an extension, for example { markdown: '# Title', margin: 10 }, with nodes of the library
	 *
	 * @param {object} node
	 * @returns {object}
	 */
	convertContentType(node) {
		const type = Object.keys(this.contentTypes).find(name => Object.prototype.hasOwnProperty.call(node, name));
		if (type === undefined) {
			return node;
		}

		const { [type]: value, ...properties } = node;

		return this.contentTypes[type](value, properties, {
			...this.contentTypeTools,
			contentTypes: this.contentTypes,
			createId: () => `_content${++this.lastContentId}`,
			isInline: this.parentNode !== null // part of a text
		});
	}

	preprocessNodeByType(node, isSectionAllowed) {
		if (node.section) {
			if (!isSectionAllowed) {
				throw new Error(`Incorrect document structure, section node is only allowed at the root level of document structure: ${stringifyNode(node)}`);
			}

			return this.preprocessSection(node);
		} else if (node.columns) {
			return this.preprocessColumns(node);
		} else if (node.stack) {
			return this.preprocessVerticalContainer(node, isSectionAllowed);
		} else if (node.ul) {
			return this.preprocessList(node);
		} else if (node.ol) {
			return this.preprocessList(node);
		} else if (node.table) {
			return this.preprocessTable(node);
		} else if (node.text !== undefined) {
			return this.preprocessText(node);
		} else if (node.toc) {
			return this.preprocessToc(node);
		} else if (node.image) {
			return this.preprocessImage(node);
		} else if (node.svg) {
			return this.preprocessSVG(node);
		} else if (node.canvas) {
			return this.preprocessCanvas(node);
		} else if (node.qr) {
			return this.preprocessQr(node);
		} else if (node.attachment) {
			return this.preprocessAttachment(node);
		} else if (node.pageReference || node.textReference) {
			return this.preprocessText(node);
		} else {
			const extension = Object.keys(EXTENSIONS).find(name => node[name] !== undefined);
			if (extension) {
				throw new Error(`Content '${extension}' needs an extension: pdfmake.use(require('pdfmake-rtl/${EXTENSIONS[extension]}')())`);
			}

			throw new Error(`Unrecognized document structure: ${stringifyNode(node)}`);
		}
	}

	preprocessSection(node) {
		node.section = this.preprocessNode(node.section);

		return node;
	}

	preprocessColumns(node) {
		let columns = node.columns = copySharedArray(node.columns, this.processedNodes);

		for (let i = 0, l = columns.length; i < l; i++) {
			columns[i] = this.preprocessNode(columns[i]);
		}

		if (node.snakingColumns && columns.length > 0) {
			// all content is in the first column
			node._snakingRTL = this.rtl ?? isListRTL(columns[0].stack || [columns[0]]);
		}

		return node;
	}

	preprocessVerticalContainer(node, isSectionAllowed) {
		let items = node.stack = copySharedArray(node.stack, this.processedNodes);

		for (let i = 0, l = items.length; i < l; i++) {
			items[i] = this.preprocessNode(items[i], isSectionAllowed);
		}

		return node;
	}

	preprocessList(node) {
		const property = node.ul ? 'ul' : 'ol';
		let items = node[property] = copySharedArray(node[property], this.processedNodes);

		for (let i = 0, l = items.length; i < l; i++) {
			items[i] = this.preprocessNode(items[i]);
		}

		return node;
	}

	preprocessTable(node) {
		const table = node.table;
		const isRTL = typeof table.rtl === 'boolean' ? table.rtl : this.rtl ?? isTableRTL(table.body);

		node._rtl = isRTL;
		table._rtl = isRTL;
		if (isRTL) {
			reverseTableColumns(table);
		}

		let col;
		let row;
		let cols;
		let rows;

		for (col = 0, cols = node.table.body[0].length; col < cols; col++) {
			for (row = 0, rows = node.table.body.length; row < rows; row++) {
				let rowData = node.table.body[row];
				let data = rowData[col];
				if (data !== undefined) {
					if (data === null) { // transform to object
						data = '';
					}
					if (!data._span) {
						rowData[col] = this.preprocessNode(data);
					}
				}
			}
		}

		return node;
	}

	preprocessText(node) {
		if (node.tocItem) {
			if (!Array.isArray(node.tocItem)) {
				node.tocItem = [node.tocItem];
			}

			for (let i = 0, l = node.tocItem.length; i < l; i++) {
				if (!isString(node.tocItem[i])) {
					node.tocItem[i] = '_default_';
				}

				let tocItemId = node.tocItem[i];

				if (!this.tocs[tocItemId]) {
					this.tocs[tocItemId] = { toc: { _items: [], _pseudo: true } };
				}

				if (!node.id) {
					node.id = `toc-${tocItemId}-${this.tocs[tocItemId].toc._items.length}`;
				}

				let tocItemRef = {
					_nodeRef: this._getNodeForNodeRef(node),
					_textNodeRef: node
				};
				this.tocs[tocItemId].toc._items.push(tocItemRef);
			}
		}

		if (node.id) {
			if (this.nodeReferences[node.id]) {
				if (!this.nodeReferences[node.id]._pseudo) {
					throw new Error(`Node id '${node.id}' already exists`);
				}

				this.nodeReferences[node.id]._nodeRef = this._getNodeForNodeRef(node);
				this.nodeReferences[node.id]._textNodeRef = node;
				this.nodeReferences[node.id]._pseudo = false;
			} else {
				this.nodeReferences[node.id] = {
					_nodeRef: this._getNodeForNodeRef(node),
					_textNodeRef: node
				};
			}
		}

		if (node.pageReference) {
			if (!this.nodeReferences[node.pageReference]) {
				this.nodeReferences[node.pageReference] = {
					_nodeRef: {},
					_textNodeRef: {},
					_pseudo: true
				};
			}
			node.text = '00000';
			node.linkToDestination = node.pageReference;
			node._pageRef = this.nodeReferences[node.pageReference];
		}

		if (node.textReference) {
			if (!this.nodeReferences[node.textReference]) {
				this.nodeReferences[node.textReference] = { _nodeRef: {}, _pseudo: true };
			}

			node.text = '';
			node.linkToDestination = node.textReference;
			node._textRef = this.nodeReferences[node.textReference];
		}

		if (node.text && node.text.text) {
			node.text = [this.preprocessNode(node.text)];
		} else if (Array.isArray(node.text)) {
			let isSetParentNode = false;
			if (this.parentNode === null) {
				this.parentNode = node;
				isSetParentNode = true;
			}

			for (let i = 0, l = node.text.length; i < l; i++) {
				node.text[i] = this.preprocessNode(node.text[i]);
			}

			if (isSetParentNode) {
				this.parentNode = null;
			}
		}

		return node;
	}

	preprocessToc(node) {
		if (!node.toc.id) {
			node.toc.id = '_default_';
		}

		node.toc.title = node.toc.title ? this.preprocessNode(node.toc.title) : null;
		node.toc._items = [];

		if (this.tocs[node.toc.id]) {
			if (!this.tocs[node.toc.id].toc._pseudo) {
				throw new Error(`TOC '${node.toc.id}' already exists`);
			}

			node.toc._items = this.tocs[node.toc.id].toc._items;
		}

		this.tocs[node.toc.id] = node;

		return node;
	}

	preprocessImage(node) {
		if ((node.image.type !== undefined) && (node.image.data !== undefined) && (node.image.type === 'Buffer') && Array.isArray(node.image.data)) {
			node.image = Buffer.from(node.image.data);
		}
		return node;
	}

	preprocessCanvas(node) {
		return node;
	}

	preprocessSVG(node) {
		return node;
	}

	preprocessQr(node) {
		return node;
	}

	preprocessAttachment(node) {
		let src = node.attachment.src;
		if (src && src.type === 'Buffer' && Array.isArray(src.data)) {
			node.attachment.src = Buffer.from(src.data);
		}
		return node;
	}

	_getNodeForNodeRef(node) {
		if (this.parentNode) {
			return this.parentNode;
		}

		return node;
	}
}

export default DocPreprocessor;
