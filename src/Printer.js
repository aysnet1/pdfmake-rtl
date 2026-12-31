import PDFDocument from './PDFDocument.js';
import LayoutBuilder from './LayoutBuilder.js';
import SVGMeasure from './SVGMeasure.js';
import { normalizePageSize, normalizePageMargin } from './PageSize.js';
import { tableLayouts } from './tableLayouts.js';
import Renderer from './Renderer.js';
import { containsArabic, getArabicFont } from './rtlUtils.js';
import { isNumber, isValue } from './helpers/variableType.js';
import { convertToDynamicContent } from './helpers/tools.js';

class PdfPrinter {

	/**
	 * @param {object} fontDescriptors font definition dictionary
	 * @param {object} virtualfs
	 * @param {object} urlResolver
	 * @param {(path: string) => boolean} localAccessPolicy
	 * @param {boolean} urlResourceCaching
	 * @param {?string} arabicFont name of the font for Arabic text without its own font, Cairo by default
	 */
	constructor(fontDescriptors, virtualfs, urlResolver, localAccessPolicy, urlResourceCaching = false, arabicFont = null) {
		this.fontDescriptors = fontDescriptors;
		this.virtualfs = virtualfs;
		this.urlResolver = urlResolver;
		this.localAccessPolicy = localAccessPolicy;
		this.urlResourceCaching = urlResourceCaching;
		this.arabicFont = arabicFont;
	}

	/**
	 * Executes layout engine for the specified document and renders it into a pdfkit document
	 * ready to be saved.
	 *
	 * @param {object} docDefinition
	 * @param {object} options
	 * @returns {Promise<PDFDocument>} resolved promise return a pdfkit document
	 */
	async createPdfKitDocument(docDefinition, options = {}) {
		const unbreakableOverflow = options.unbreakableOverflow === undefined ? 'allowBreak' : options.unbreakableOverflow;
		if (unbreakableOverflow !== 'allowBreak' && unbreakableOverflow !== 'error') {
			throw new Error("Invalid unbreakableOverflow option. Expected 'allowBreak' or 'error'.");
		}

		await this.resolveUrls(docDefinition);

		docDefinition.version = docDefinition.version || '1.3';
		docDefinition.subset = docDefinition.subset || undefined;
		docDefinition.tagged = typeof docDefinition.tagged === 'boolean' ? docDefinition.tagged : false;
		docDefinition.displayTitle = typeof docDefinition.displayTitle === 'boolean' ? docDefinition.displayTitle : false;
		docDefinition.compress = typeof docDefinition.compress === 'boolean' ? docDefinition.compress : true;
		docDefinition.images = docDefinition.images || {};
		docDefinition.attachments = docDefinition.attachments || {};
		docDefinition.pageMargins = isValue(docDefinition.pageMargins) ? docDefinition.pageMargins : 40;
		docDefinition.patterns = docDefinition.patterns || {};

		if (docDefinition.header && typeof docDefinition.header !== 'function') {
			docDefinition.header = convertToDynamicContent(docDefinition.header);
		}

		if (docDefinition.footer && typeof docDefinition.footer !== 'function') {
			docDefinition.footer = convertToDynamicContent(docDefinition.footer);
		}

		let pageSize = normalizePageSize(docDefinition.pageSize, docDefinition.pageOrientation);

		let pdfOptions = {
			size: [pageSize.width, pageSize.height],
			pdfVersion: docDefinition.version,
			subset: docDefinition.subset,
			tagged: docDefinition.tagged,
			displayTitle: docDefinition.displayTitle,
			compress: docDefinition.compress,
			userPassword: docDefinition.userPassword,
			ownerPassword: docDefinition.ownerPassword,
			permissions: docDefinition.permissions,
			lang: docDefinition.language,
			fontLayoutCache: typeof options.fontLayoutCache === 'boolean' ? options.fontLayoutCache : true,
			bufferPages: options.bufferPages || false,
			autoFirstPage: false,
			info: createMetadata(docDefinition),
			font: null
		};

		this.pdfKitDoc = new PDFDocument(this.fontDescriptors, docDefinition.images, docDefinition.patterns, docDefinition.attachments, pdfOptions, this.virtualfs, this.localAccessPolicy);
		this.pdfKitDoc.arabicFont = this.arabicFont;
		embedFiles(docDefinition, this.pdfKitDoc);

		const builder = new LayoutBuilder(pageSize, normalizePageMargin(docDefinition.pageMargins), new SVGMeasure(), unbreakableOverflow);

		builder.registerTableLayouts(tableLayouts);
		if (options.tableLayouts) {
			builder.registerTableLayouts(options.tableLayouts);
		}
		builder.registerContentTypes(options.contentTypes);

		// the Arabic font (Cairo unless another one was chosen) is the default font of documents with right-to-left content, if it is available. The font of other
		// documents is chosen in TextInlines, so Arabic text only in header, footer or image caption is readable too.
		const isRTL = docDefinition.rtl === true || this._containsRTLContent(docDefinition.content, Object.keys(options.contentTypes || {}));
		const arabicFont = getArabicFont(this.pdfKitDoc);
		let defaultStyle = docDefinition.defaultStyle || (isRTL && arabicFont ? { fontSize: 14, font: arabicFont } : { fontSize: 12 });
		if (typeof docDefinition.rtl === 'boolean') {
			defaultStyle = { ...defaultStyle, rtl: docDefinition.rtl };
		}
		if (docDefinition.mathDirection) {
			defaultStyle = { ...defaultStyle, mathDirection: docDefinition.mathDirection };
		}

		let pages = builder.layoutDocument(docDefinition.content, this.pdfKitDoc, docDefinition.styles || {}, defaultStyle, docDefinition.background, docDefinition.header, docDefinition.footer, docDefinition.watermark, docDefinition.pageBreakBefore);
		let maxNumberPages = docDefinition.maxPagesNumber || -1;
		if (isNumber(maxNumberPages) && maxNumberPages > -1) {
			pages = pages.slice(0, maxNumberPages);
		}

		const renderer = new Renderer(this.pdfKitDoc, options.progressCallback);
		renderer.renderPages(pages);

		return this.pdfKitDoc;
	}

	/**
	 * @param {object} docDefinition
	 * @returns {Promise}
	 */
	async resolveUrls(docDefinition) {
		if (!this.urlResolver) { // all files are local
			return;
		}

		const getExtendedUrl = url => {
			if (typeof url === 'object') {
				return { url: url.url, headers: url.headers, cache: url.cache === undefined ? this.urlResourceCaching : url.cache === true };
			}

			return { url: url, headers: {}, cache: this.urlResourceCaching };
		};

		for (let font in this.fontDescriptors) {
			if (this.fontDescriptors.hasOwnProperty(font)) {
				if (this.fontDescriptors[font].normal) {
					if (Array.isArray(this.fontDescriptors[font].normal)) { // TrueType Collection
						let url = getExtendedUrl(this.fontDescriptors[font].normal[0]);
						this.urlResolver.resolve(url.url, url.headers, url.cache);
					} else {
						let url = getExtendedUrl(this.fontDescriptors[font].normal);
						this.urlResolver.resolve(url.url, url.headers, url.cache);
					}
				}
				if (this.fontDescriptors[font].bold) {
					if (Array.isArray(this.fontDescriptors[font].bold)) { // TrueType Collection
						let url = getExtendedUrl(this.fontDescriptors[font].bold[0]);
						this.urlResolver.resolve(url.url, url.headers, url.cache);
					} else {
						let url = getExtendedUrl(this.fontDescriptors[font].bold);
						this.urlResolver.resolve(url.url, url.headers, url.cache);
					}
				}
				if (this.fontDescriptors[font].italics) {
					if (Array.isArray(this.fontDescriptors[font].italics)) { // TrueType Collection
						let url = getExtendedUrl(this.fontDescriptors[font].italics[0]);
						this.urlResolver.resolve(url.url, url.headers, url.cache);
					} else {
						let url = getExtendedUrl(this.fontDescriptors[font].italics);
						this.urlResolver.resolve(url.url, url.headers, url.cache);
					}
				}
				if (this.fontDescriptors[font].bolditalics) {
					if (Array.isArray(this.fontDescriptors[font].bolditalics)) { // TrueType Collection
						let url = getExtendedUrl(this.fontDescriptors[font].bolditalics[0]);
						this.urlResolver.resolve(url.url, url.headers, url.cache);
					} else {
						let url = getExtendedUrl(this.fontDescriptors[font].bolditalics);
						this.urlResolver.resolve(url.url, url.headers, url.cache);
					}
				}
			}
		}

		if (docDefinition.images) {
			for (let image in docDefinition.images) {
				if (docDefinition.images.hasOwnProperty(image)) {
					let url = getExtendedUrl(docDefinition.images[image]);
					this.urlResolver.resolve(url.url, url.headers, url.cache);
				}
			}
		}

		if (docDefinition.attachments) {
			for (let attachment in docDefinition.attachments) {
				if (docDefinition.attachments.hasOwnProperty(attachment) && docDefinition.attachments[attachment].src) {
					let url = getExtendedUrl(docDefinition.attachments[attachment].src);
					this.urlResolver.resolve(url.url, url.headers, url.cache);
				}
			}
		}

		if (docDefinition.files) {
			for (let file in docDefinition.files) {
				if (docDefinition.files.hasOwnProperty(file) && docDefinition.files[file].src) {
					let url = getExtendedUrl(docDefinition.files[file].src);
					this.urlResolver.resolve(url.url, url.headers, url.cache);
				}
			}
		}

		await this.urlResolver.resolved();
	}

	/**
	 * Check if content contains RTL characters
	 * @param {any} content - Document content
	 * @param {Array} contentTypes - Names of content types added by extensions
	 * @returns {boolean} - True if content contains RTL characters
	 * @private
	 */
	_containsRTLContent(content, contentTypes = []) {
		if (!content) {
			return false;
		}

		// Handle arrays
		if (Array.isArray(content)) {
			return content.some(item => this._containsRTLContent(item, contentTypes));
		}

		// Handle strings
		if (typeof content === 'string') {
			return containsArabic(content);
		}

		// Handle objects
		if (typeof content === 'object') {
			// Check rtl property
			if (content.rtl === true) {
				return true;
			}

			if (contentTypes.some(name => containsArabic(content[name]))) {
				return true;
			}

			// Check nested structures
			if (content.text && this._containsRTLContent(content.text, contentTypes)) {
				return true;
			}
			if (content.section && this._containsRTLContent(content.section, contentTypes)) {
				return true;
			}
			if (content.stack && this._containsRTLContent(content.stack, contentTypes)) {
				return true;
			}
			if (content.columns && this._containsRTLContent(content.columns, contentTypes)) {
				return true;
			}
			if (content.ul && this._containsRTLContent(content.ul, contentTypes)) {
				return true;
			}
			if (content.ol && this._containsRTLContent(content.ol, contentTypes)) {
				return true;
			}
			if (content.table && content.table.body && this._containsRTLContent(content.table.body, contentTypes)) {
				return true;
			}
		}

		return false;
	}
}

function createMetadata(docDefinition) {
	// PDF standard has these properties reserved: Title, Author, Subject, Keywords,
	// Creator, Producer, CreationDate, ModDate, Trapped.
	// To keep the pdfmake api consistent, the info field are defined lowercase.
	// Custom properties don't contain a space.
	function standardizePropertyKey(key) {
		let standardProperties = ['Title', 'Author', 'Subject', 'Keywords',
			'Creator', 'Producer', 'CreationDate', 'ModDate', 'Trapped'];
		let standardizedKey = key.charAt(0).toUpperCase() + key.slice(1);
		if (standardProperties.includes(standardizedKey)) {
			return standardizedKey;
		}

		return key.replace(/\s+/g, '');
	}

	let info = {
		Producer: 'pdfmake',
		Creator: 'pdfmake'
	};

	if (docDefinition.info) {
		for (let key in docDefinition.info) {
			let value = docDefinition.info[key];
			if (value) {
				key = standardizePropertyKey(key);
				info[key] = value;
			}
		}
	}
	return info;
}

function embedFiles(docDefinition, pdfKitDoc) {
	if (docDefinition.files) {
		for (const key in docDefinition.files) {
			const file = { ...docDefinition.files[key] };

			if (!file.src) return;

			if (typeof file.src === 'object' && file.src.url) {
				file.src = file.src.url;
			}

			if (pdfKitDoc.virtualfs && pdfKitDoc.virtualfs.existsSync(file.src)) {
				file.src = pdfKitDoc.virtualfs.readFileSync(file.src);
			}

			file.name = file.name || key;
			pdfKitDoc.file(file.src, file);
		}
	}
}

export default PdfPrinter;
