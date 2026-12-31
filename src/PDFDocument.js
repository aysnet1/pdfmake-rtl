import { PDFDocument as PDFKit } from 'pdfkit';
import { isString } from './helpers/variableType';

const typeName = (bold, italics) => {
	let type = 'normal';
	if (bold && italics) {
		type = 'bolditalics';
	} else if (bold) {
		type = 'bold';
	} else if (italics) {
		type = 'italics';
	}
	return type;
};

/**
 * pdfkit writes the PostScript name of a font into the PDF as it is, so a crafted font file could add its own
 * objects to the document (CVE-2026-151173). Characters which are not allowed in a PDF name are replaced.
 *
 * @param {object} font fontkit font, undefined for standard fonts
 */
const sanitizeFontName = font => {
	if (font && isString(font.postscriptName)) {
		const value = font.postscriptName.replace(/[^!-~]|[()<>[\]{}/%#]/g, '_');
		Object.defineProperty(font, 'postscriptName', { value, configurable: true });
	}
};

const MAX_DECODED_PIXELS = 64 * 1024 * 1024;
const MAX_DEFLATE_RATIO = 1032;

/**
 * pdfkit has to unpack transparent and interlaced PNG images, so a few bytes could take gigabytes of memory
 *
 * @param {object} image
 */
const validateImageSize = image => {
	const png = image.image;
	if (!png || !png.pixelBitlength) { // JPEG is never unpacked
		return;
	}

	if (!png.hasAlphaChannel && !png.transparency.indexed && png.interlaceMethod !== 1) {
		return;
	}

	const rowLength = Math.ceil(png.width * png.pixelBitlength / 8) + 1;
	if (png.imgData.length * MAX_DEFLATE_RATIO < rowLength * png.height) {
		throw new Error('PNG image is not complete');
	}
	if (png.width * png.height > MAX_DECODED_PIXELS) {
		throw new Error(`PNG image with transparency is too large (${png.width}x${png.height}), save it without transparency or with less pixels`);
	}
};

class PDFDocument extends PDFKit {
	constructor(fonts = {}, images = {}, patterns = {}, attachments = {}, options = {}, virtualfs = null, localAccessPolicy = null) {
		super(options);

		this.fonts = {};
		this.fontCache = {};
		for (let font in fonts) {
			if (fonts.hasOwnProperty(font)) {
				let fontDef = fonts[font];

				this.fonts[font] = {
					normal: fontDef.normal,
					bold: fontDef.bold,
					italics: fontDef.italics,
					bolditalics: fontDef.bolditalics
				};
			}
		}

		this.patterns = {};
		for (let pattern in patterns) {
			if (patterns.hasOwnProperty(pattern)) {
				let patternDef = patterns[pattern];
				this.patterns[pattern] = this.pattern(patternDef.boundingBox, patternDef.xStep, patternDef.yStep, patternDef.pattern, patternDef.colored);
			}
		}


		this.images = images;
		this.attachments = attachments;
		this.virtualfs = virtualfs;
		this.localAccessPolicy = localAccessPolicy;
		this.arabicFont = null; // Cairo
	}

	link(x, y, width, height, url, options) {
		if (isString(url) && /[^\x20-\x7E]/.test(url)) { // PDF readers open only links in ASCII
			try {
				url = new URL(url).href;
			} catch { // not an absolute URL
				url = encodeURI(url.toWellFormed ? url.toWellFormed() : url);
			}
		}

		return super.link(x, y, width, height, url, options);
	}

	getFontType(bold, italics) {
		return typeName(bold, italics);
	}

	getFontFile(familyName, bold, italics) {
		let type = this.getFontType(bold, italics);
		if (!this.fonts[familyName] || !this.fonts[familyName][type]) {
			return null;
		}

		return this.fonts[familyName][type];
	}

	provideFont(familyName, bold, italics) {
		let type = this.getFontType(bold, italics);
		if (this.getFontFile(familyName, bold, italics) === null) {
			throw new Error(`Font '${familyName}' in style '${type}' is not defined in the font section of the document definition.`);
		}

		this.fontCache[familyName] = this.fontCache[familyName] || {};

		if (!this.fontCache[familyName][type]) {
			let def = this.fonts[familyName][type];
			if (!Array.isArray(def)) {
				def = [def];
			} else {
				def = def.slice(); // do not change the font definition shared by all documents
			}

			def[0] = this.resolveFile(def[0]);

			this.fontCache[familyName][type] = this.font(...def)._font;
			sanitizeFontName(this.fontCache[familyName][type].font);
		}

		return this.fontCache[familyName][type];
	}

	openImage(src) {
		const image = super.openImage(src);
		if (image) {
			validateImageSize(image);
		}
		return image;
	}

	provideImage(src) {
		const realImageSrc = src => {
			let image = this.images[src] || src;

			if (isString(image) && image.startsWith('data:')) {
				let index = image.indexOf('base64,');
				if (index > -1) {
					return Buffer.from(image.substring(index + 7), 'base64');
				}
			}

			return this.resolveFile(image);
		};

		if (this._imageRegistry[src]) {
			return this._imageRegistry[src];
		}

		let image;
		let imageSrc = realImageSrc(src);

		try {
			image = this.openImage(imageSrc);
			if (!image) {
				throw new Error('No image');
			}
		} catch (error) {
			throw new Error(`Invalid image: ${error.toString()}\nImages dictionary should contain dataURL entries (or local file paths in node.js)`, { cause: error });
		}

		image.embed(this);
		this._imageRegistry[src] = image;

		return image;
	}

	/**
	 * @param {Array} color pdfmake format: [<pattern name>, <color>]
	 * @returns {Array} pdfkit format: [<pattern object>, <color>]
	 */
	providePattern(color) {
		if (Array.isArray(color) && color.length === 2) {
			return [this.patterns[color[0]], color[1]];
		}

		return null;
	}

	provideAttachment(src) {
		const checkRequired = obj => {
			if (!obj) {
				throw new Error('No attachment');
			}
			if (!obj.src) {
				throw new Error('The "src" key is required for attachments');
			}

			return obj;
		};

		let attachment = checkRequired(typeof src === 'object' ? src : this.attachments[src]);

		return { ...attachment, src: this.resolveFile(attachment.src) };
	}

	file(src, options = {}) {
		this.validateLocalFile(src);

		return super.file(src, options);
	}

	/**
	 * Returns content of file from the virtual file system, or the path if it may be read from the disk
	 *
	 * @param {any} src path, URL, { url, headers } object or binary data
	 * @returns {any}
	 */
	resolveFile(src) {
		if (src && src.url) {
			src = src.url;
		}

		if (this.virtualfs && this.virtualfs.existsSync(src)) {
			return this.virtualfs.readFileSync(src);
		}

		this.validateLocalFile(src);

		return src;
	}

	/**
	 * Checks access to an image which is opened by svg-to-pdfkit
	 *
	 * @param {string} src
	 */
	validateImage(src) {
		if (!this._imageRegistry[src]) {
			this.validateLocalFile(src);
		}
	}

	/**
	 * @param {any} path
	 */
	validateLocalFile(path) {
		if (!this.localAccessPolicy || !isString(path) || path.startsWith('data:')) {
			return;
		}

		if (this.localAccessPolicy(path) !== true) {
			throw new Error(`Access to local file denied by local access policy: ${path}`);
		}
	}

	setOpenActionAsPrint() {
		let printActionRef = this.ref({
			Type: 'Action',
			S: 'Named',
			N: 'Print'
		});
		this._root.data.OpenAction = printActionRef;
		printActionRef.end();
	}
}

export default PDFDocument;
