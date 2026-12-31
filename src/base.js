import Printer from './Printer.js';
import virtualfs, { VirtualFileSystem } from './virtual-fs.js';
import { pack } from './helpers/tools.js';
import { isObject, isString } from './helpers/variableType.js';
import URLResolver, { defaultUrlProtocols, fetchUrl } from './URLResolver.js';

const FONT_STYLES = ['normal', 'bold', 'italics', 'bolditalics'];

const isBinary = source => source instanceof Uint8Array || source instanceof ArrayBuffer;

/**
 * A missing style uses the closest style which is defined
 *
 * @param {string|Uint8Array|ArrayBuffer|Array|object} source
 * @returns {object} font definition with all four styles
 */
const createFontDefinition = source => {
	const isSingleFile = isString(source) || isBinary(source) || Array.isArray(source) || (isObject(source) && isString(source.url));
	const styles = isSingleFile ? { normal: source } : source;

	if (!isObject(styles) || !FONT_STYLES.some(style => styles[style])) {
		throw new Error("Parameter 'source' has an invalid type. URL, file path, binary data or object with font styles expected.");
	}

	const unknownStyle = Object.keys(styles).find(style => !FONT_STYLES.includes(style));
	if (unknownStyle) {
		throw new Error(`Unknown font style '${unknownStyle}'. Supported styles are ${FONT_STYLES.join(', ')}.`);
	}

	const normal = styles.normal || styles.bold || styles.italics || styles.bolditalics;
	const bold = styles.bold || normal;
	const italics = styles.italics || normal;

	return { normal, bold, italics, bolditalics: styles.bolditalics || styles.bold || italics };
};

class pdfmake {

	constructor() {
		this.sharedVirtualfs = virtualfs;
		this.urlResourceCaching = false;
		this.urlResourceConcurrency = 5;
		this.urlAccessPolicy = undefined;
		this.urlProtocols = new Map(defaultUrlProtocols);
		this.localAccessPolicy = undefined;
		this.accessPolicyWarned = false;
		this.arabicFont = null;
	}

	/**
	 * @returns {VirtualFileSystem} files shared by all documents
	 */
	get virtualfs() {
		return this.sharedVirtualfs;
	}

	set virtualfs(virtualfs) {
		this.sharedVirtualfs = virtualfs;
	}

	/**
	 * @param {object} docDefinition
	 * @param {?object} options
	 * @returns {object}
	 */
	createPdf(docDefinition, options = {}) {
		if (!isObject(docDefinition)) {
			throw new Error("Parameter 'docDefinition' has an invalid type. Object expected.");
		}

		if (!isObject(options)) {
			throw new Error("Parameter 'options' has an invalid type. Object expected.");
		}

		if (this.arabicFont !== null && !(this.fonts && this.fonts[this.arabicFont])) {
			throw new Error(`Arabic font '${this.arabicFont}' is not defined. Add it with addFont() or addFonts().`);
		}

		options.progressCallback = this.progressCallback;
		options.tableLayouts = this.tableLayouts;
		options.contentTypes = this.contentTypes;

		const isServer = typeof process !== 'undefined' && process?.versions?.node && !this.accessPolicyWarned;
		this.accessPolicyWarned = true; // servers create many documents, one warning is enough
		if (typeof this.urlAccessPolicy === 'undefined' && isServer) {
			console.warn(
				'No URL access policy defined. Consider using setUrlAccessPolicy() to restrict external resource downloads.'
			);
		}
		if (typeof this.localAccessPolicy === 'undefined' && isServer) {
			console.warn(
				'No local access policy defined. Consider using setLocalAccessPolicy() to restrict local file system access.'
			);
		}

		const documentVirtualfs = new VirtualFileSystem(this.sharedVirtualfs);
		let urlResolver = new URLResolver(documentVirtualfs, this.sharedVirtualfs, this.urlResourceConcurrency, this.urlProtocols);
		urlResolver.setUrlAccessPolicy(this.urlAccessPolicy);

		let printer = new Printer(this.fonts, documentVirtualfs, urlResolver, this.localAccessPolicy, this.urlResourceCaching, this.arabicFont);
		const pdfDocumentPromise = printer.createPdfKitDocument(docDefinition, options);

		return this._transformToDocument(pdfDocumentPromise);
	}

	/**
	 * @param {(url: string) => boolean} callback
	 */
	setUrlAccessPolicy(callback) {
		if (callback !== undefined && callback !== null && typeof callback !== 'function') {
			throw new Error("Parameter 'callback' has an invalid type. Function or undefined expected.");
		}

		this.urlAccessPolicy = callback ?? undefined;
	}

	/**
	 * @param {string} protocol
	 * @param {(url: string, headers: object, validateUrlAccessPolicy: Function) => Promise<{buffer: (ArrayBuffer|Uint8Array), url: string}>} [handler]
	 */
	registerUrlProtocol(protocol, handler = fetchUrl) {
		if (typeof protocol !== 'string' || !/^[a-z][a-z\d+.-]*:?$/i.test(protocol)) {
			throw new Error("Parameter 'protocol' has an invalid value. URL scheme expected.");
		}
		if (typeof handler !== 'function') {
			throw new Error("Parameter 'handler' has an invalid type. Function expected.");
		}

		this.urlProtocols.set(protocol.replace(/:$/, '').toLowerCase(), handler);
	}

	/**
	 * @param {string} protocol
	 */
	unregisterUrlProtocol(protocol) {
		if (typeof protocol !== 'string' || !/^[a-z][a-z\d+.-]*:?$/i.test(protocol)) {
			throw new Error("Parameter 'protocol' has an invalid value. URL scheme expected.");
		}

		protocol = protocol.replace(/:$/, '').toLowerCase();
		this.urlProtocols.delete(protocol);
		for (const filename of this.sharedVirtualfs.storage.keys()) {
			if (filename.toLowerCase().startsWith(protocol + ':')) {
				this.sharedVirtualfs.unlinkSync(filename);
			}
		}
	}

	/**
	 * @param {boolean} enabled
	 */
	setUrlResourceCaching(enabled) {
		if (typeof enabled !== 'boolean') {
			throw new Error("Parameter 'enabled' has an invalid type. Boolean expected.");
		}

		this.urlResourceCaching = enabled;
	}

	/**
	 * @param {number} concurrency
	 */
	setUrlResourceConcurrency(concurrency) {
		if (!Number.isInteger(concurrency) || concurrency < 1) {
			throw new Error("Parameter 'concurrency' must be a positive integer.");
		}

		this.urlResourceConcurrency = concurrency;
	}

	clearUrlResourceCache() {
		for (const filename of this.sharedVirtualfs.storage.keys()) {
			const protocol = /^([a-z][a-z\d+.-]*):/i.exec(filename);
			if (protocol && this.urlProtocols.has(protocol[1].toLowerCase())) {
				this.sharedVirtualfs.unlinkSync(filename);
			}
		}
	}

	setProgressCallback(callback) {
		this.progressCallback = callback;
	}

	addTableLayouts(tableLayouts) {
		this.tableLayouts = pack(this.tableLayouts, tableLayouts);
	}

	setTableLayouts(tableLayouts) {
		this.tableLayouts = tableLayouts;
	}

	clearTableLayouts() {
		this.tableLayouts = {};
	}

	addFonts(fonts) {
		this.fonts = pack(this.fonts, fonts);
	}

	/**
	 * Defines one font. Missing styles use the closest style which is defined.
	 *
	 * @example
	 * pdfmake.addFont('Amiri', 'https://example.com/Amiri-Regular.ttf', { arabic: true });
	 * pdfmake.addFont('Amiri', { normal: 'fonts/Amiri-Regular.ttf', bold: 'fonts/Amiri-Bold.ttf' });
	 *
	 * @param {string} name used as value of the "font" property
	 * @param {string|Uint8Array|ArrayBuffer|Array|object} source URL, file path, binary data, or object with these for the styles normal, bold, italics and bolditalics
	 * @param {object} options
	 * @param {boolean} options.arabic use the font for Arabic text without its own font, instead of Cairo
	 */
	addFont(name, source, options = {}) {
		if (!isString(name) || name === '') {
			throw new Error("Parameter 'name' has an invalid type. Non-empty string expected.");
		}

		this.addFonts({ [name]: createFontDefinition(source) });

		if (options.arabic === true) {
			this.setArabicFont(name);
		}
	}

	/**
	 * Chooses the font for Arabic, Persian and Urdu text without its own font.
	 *
	 * @param {?string} name name of a defined font, null for Cairo
	 */
	setArabicFont(name) {
		if (name !== null && (!isString(name) || name === '')) {
			throw new Error("Parameter 'name' has an invalid type. Non-empty string or null expected.");
		}

		this.arabicFont = name;
	}

	/**
	 * Adds an extension with new types of content, for example { markdown: '# Title' }
	 *
	 * @param {object} extension object with "contentTypes": names of properties and functions which convert their value
	 */
	use(extension) {
		const contentTypes = isObject(extension) && extension.contentTypes;
		if (!isObject(contentTypes) || !Object.values(contentTypes).every(convert => typeof convert === 'function')) {
			throw new Error("Parameter 'extension' has an invalid type. Object with 'contentTypes' expected.");
		}

		this.contentTypes = { ...this.contentTypes, ...contentTypes };
	}

	setFonts(fonts) {
		this.fonts = fonts;
	}

	clearFonts() {
		this.fonts = {};
	}

	_transformToDocument(doc) {
		return doc;
	}

}

export default pdfmake;
