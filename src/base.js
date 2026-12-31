import Printer from './Printer';
import virtualfs, { VirtualFileSystem } from './virtual-fs';
import URLResolver from './URLResolver';
import { pack } from './helpers/tools';
import { isObject } from './helpers/variableType';

const isServer = () => typeof process !== 'undefined' && !!(process.versions && process.versions.node);

const checkPolicyCallback = callback => {
	if (callback !== null && callback !== undefined && typeof callback !== 'function') {
		throw new Error("Parameter 'callback' has an invalid type. Function or null expected.");
	}

	return callback || null;
};

class pdfmake {

	constructor() {
		this.virtualfs = virtualfs;
		this.urlAccessPolicy = null;
		this.localAccessPolicy = null;
		this.urlResourceCaching = false;
		this.accessPolicyWarned = false;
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

		this._warnAboutMissingAccessPolicy();

		// downloaded files are kept per document, otherwise one document could read what another one downloaded
		const documentVirtualfs = this.urlResourceCaching ? this.virtualfs : new VirtualFileSystem(this.virtualfs);
		const urlResolver = new URLResolver(documentVirtualfs, this.urlAccessPolicy);

		let printer = new Printer(this.fonts, documentVirtualfs, urlResolver, this.localAccessPolicy);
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
