/*
 * Images inside of the text (data:image/png and data:image/jpeg). Their headers are checked here, because a small file can
 * say that it has billions of pixels, and pdfkit would reserve memory for all of them.
 */

const MAX_PIXELS = 40000000;

const DATA_URL = /^data:image\/(png|jpe?g);base64,/i;

/**
 * @param {string} base64
 * @returns {Uint8Array}
 */
const decode = base64 => {
	const text = atob(base64);
	const bytes = new Uint8Array(text.length);
	for (let i = 0; i < text.length; i++) {
		bytes[i] = text.charCodeAt(i);
	}

	return bytes;
};

/**
 * PNG with transparency is unpacked by pdfkit without a limit, so on a server its real size is checked first.
 * In a browser the page could block only itself.
 *
 * @param {Array} parts packed parts of the image
 * @param {number} maxLength
 * @returns {boolean}
 */
const isUnpackedSizeAllowed = (parts, maxLength) => {
	const zlib = typeof process !== 'undefined' && typeof process.getBuiltinModule === 'function' && process.getBuiltinModule('zlib');
	if (!zlib) {
		return true;
	}

	try {
		zlib.inflateSync(Buffer.concat(parts), { maxOutputLength: maxLength });
	} catch {
		return false;
	}

	return true;
};

const readPNG = bytes => {
	const view = new DataView(bytes.buffer);
	if (bytes.length < 33 || view.getUint32(0) !== 0x89504E47 || view.getUint32(12) !== 0x49484452) {
		return null;
	}
	const [width, height] = [view.getUint32(16), view.getUint32(20)];
	const bytesPerPixel = Math.ceil(bytes[24] * ({ 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[bytes[25]] || 4) / 8);

	const parts = [];
	let isComplete = false;
	for (let position = 8; position + 12 <= bytes.length;) {
		const length = view.getUint32(position);
		const type = view.getUint32(position + 4);
		if (position + 12 + length > bytes.length) {
			break;
		}
		if (type === 0x49444154) { // IDAT
			parts.push(bytes.subarray(position + 8, position + 8 + length));
		} else if (type === 0x49454E44) { // IEND
			isComplete = true;
			break;
		}
		position += 12 + length;
	}

	if (!isComplete || parts.length === 0 || width * height > MAX_PIXELS ||
		// one byte more for every row, and more rows if the image is interlaced
		!isUnpackedSizeAllowed(parts, width * height * bytesPerPixel + height * 16 + 1024)) {
		return null;
	}

	return { width, height };
};

const readJPEG = bytes => {
	const view = new DataView(bytes.buffer);
	if (bytes.length < 4 || view.getUint16(0) !== 0xFFD8) {
		return null;
	}

	for (let position = 2; position + 10 <= bytes.length;) {
		if (bytes[position] !== 0xFF) {
			return null;
		}
		const marker = bytes[position + 1];
		if (marker >= 0xC0 && marker <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(marker)) {
			return { width: view.getUint16(position + 7), height: view.getUint16(position + 5) };
		}
		position += 2 + view.getUint16(position + 2);
	}

	return null;
};

/**
 * @param {any} src
 * @returns {?object} src, width and height in pixels, or null if it is not a readable image inside of the text
 */
export function readImage(src) {
	const type = typeof src === 'string' && src.trim().match(DATA_URL);
	if (!type) {
		return null;
	}

	const base64 = src.trim().slice(type[0].length).replace(/\s+/g, '');
	const isPNG = type[1].toLowerCase() === 'png';
	let size;
	try {
		const bytes = decode(base64);
		size = isPNG ? readPNG(bytes) : readJPEG(bytes);
	} catch {
		return null;
	}

	return size && size.width > 0 && size.height > 0
		? { src: `data:image/${isPNG ? 'png' : 'jpeg'};base64,${base64}`, width: size.width, height: size.height }
		: null;
}
