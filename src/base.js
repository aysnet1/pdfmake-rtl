import Printer from './Printer';
import virtualfs, { VirtualFileSystem } from './virtual-fs';
import URLResolver from './URLResolver';
import { pack } from './helpers/tools';
import { isObject, isString } from './helpers/variableType';

const isServer = () => typeof process !== 'undefined' && !!(process.versions && process.versions.node);

const checkPolicyCallback = callback => {
	if (callback !== null && callback !== undefined && typeof callback !== 'function') {
		throw new Error("Parameter 'callback' has an invalid type. Function or null expected.");
	}

	return callback || null;
};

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
		this.virtualfs = virtualfs;
		this.urlAccessPolicy = null;
		this.localAccessPolicy = null;
		this.urlResourceCaching = false;
		this.accessPolicyWarned = false;
		this.arabicFont = null;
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

		options.progressCallback = this.progressCallback;
		options.tableLayouts = this.tableLayouts;

		if (this.arabicFont !== null && !(this.fonts && this.fonts[this.arabicFont])) {
			throw new Error(`Arabic font '${this.arabicFont}' is not defined. Add it with addFont() or addFonts().`);
		}

		this._warnAboutMissingAccessPolicy();

		// downloaded files are kept per document, otherwise one document could read what another one downloaded
		const documentVirtualfs = this.urlResourceCaching ? this.virtualfs : new VirtualFileSystem(this.virtualfs);
		const urlResolver = new URLResolver(documentVirtualfs, this.urlAccessPolicy);

		let printer = new Printer(this.fonts, documentVirtualfs, urlResolver, this.localAccessPolicy, this.arabicFont);
		const pdfDocumentPromise = printer.createPdfKitDocument(docDefinition, options);

		return this._transformToDocument(pdfDocumentPromise);
	}

	/**
	 * Decides which URLs may be downloaded, it is called before every request (redirects included).
	 *
	 * @param {?(url: string) => boolean} callback returns true for allowed URL
	 */
	setUrlAccessPolicy(callback) {
		this.urlAccessPolicy = checkPolicyCallback(callback);
	}

	/**
	 * Decides which local files may be read (images, fonts, attachments and embedded files).
	 *
	 * @param {?(path: string) => boolean} callback returns true for allowed path
	 */
	setLocalAccessPolicy(callback) {
		this.localAccessPolicy = checkPolicyCallback(callback);
	}

	/**
	 * Shares downloaded files between all documents. Enable it only if every document is trusted, because
	 * the shared files are found by URL alone, without the access policy and the headers.
	 *
	 * @param {boolean} enabled
	 */
	setUrlResourceCaching(enabled) {
		if (typeof enabled !== 'boolean') {
			throw new Error("Parameter 'enabled' has an invalid type. Boolean expected.");
		}

		this.urlResourceCaching = enabled;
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

	addFonts(fonts) {
		this.fonts = pack(this.fonts, fonts);
	}

	setFonts(fonts) {
		this.fonts = fonts;
	}

	clearFonts() {
		this.fonts = {};
	}

	_warnAboutMissingAccessPolicy() {
		if (this.accessPolicyWarned || !isServer() || (this.urlAccessPolicy && this.localAccessPolicy)) {
			return;
		}

		this.accessPolicyWarned = true;
		console.warn('pdfmake-rtl: no access policy is defined. If document definitions come from users, restrict what they can read with setUrlAccessPolicy() and setLocalAccessPolicy().');
	}

	_transformToDocument(doc) {
		return doc;
	}

}

export default pdfmake;
