/*
 * Small part of CSS which has the same meaning in pdfmake. Everything else is ignored.
 */

const MAX_FONT_SIZE = 200;

const UNITS = { px: 0.75, pt: 1, pc: 12, in: 72, cm: 72 / 2.54, mm: 72 / 25.4 };
const FONT_SIZES = { 'xx-small': 0.6, 'x-small': 0.75, small: 0.89, medium: 1, large: 1.2, 'x-large': 1.5, 'xx-large': 2, smaller: 0.83, larger: 1.2 };

const COLOR_NAMES = new Set(('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood ' +
	'cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey ' +
	'darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey ' +
	'darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite ' +
	'gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon ' +
	'lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue ' +
	'lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid ' +
	'mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin ' +
	'navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff ' +
	'peru pink plum powderblue purple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue ' +
	'slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen').split(' '));

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const toHex = value => Math.round(clamp(value, 0, 255)).toString(16).padStart(2, '0');

const hslToRgb = (hue, saturation, lightness) => [0, 8, 4].map(n => {
	const k = (n + (((hue % 360) + 360) % 360) / 30) % 12;

	return 255 * (lightness - saturation * Math.min(lightness, 1 - lightness) * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
});

/**
 * @param {?string} value
 * @returns {?string} color for pdfmake, or null if the color is not valid or it is transparent
 */
export function parseColor(value) {
	const color = String(value || '').trim().toLowerCase();
	if (color.length > 60) {
		return null;
	}
	if (COLOR_NAMES.has(color)) {
		return color;
	}
	if (/^#(?:[\da-f]{3}|[\da-f]{6})$/.test(color)) {
		return color;
	}
	if (/^#(?:[\da-f]{4}|[\da-f]{8})$/.test(color)) { // with alpha
		return color.length === 5 ? color.slice(0, 4) : color.slice(0, 7);
	}

	const match = color.match(/^(rgb|hsl)a?\(([^()]*)\)$/);
	const parts = match ? match[2].split(/[\s,/]+/).filter(part => part !== '') : [];
	const numbers = parts.map(parseFloat);
	if (parts.length < 3 || numbers.some(Number.isNaN) || numbers[3] === 0) {
		return null;
	}
	const rgb = match[1] === 'hsl'
		? hslToRgb(numbers[0], clamp(numbers[1] / 100, 0, 1), clamp(numbers[2] / 100, 0, 1))
		: numbers.slice(0, 3).map((number, index) => parts[index].endsWith('%') ? number * 2.55 : number);

	return `#${rgb.map(toHex).join('')}`;
}

/**
 * @param {?string} value
 * @param {number} fontSize for units em and %
 * @returns {?number} length in points
 */
export function parseLength(value, fontSize) {
	const match = String(value ?? '').trim().toLowerCase().match(/^(\d{1,6}(?:\.\d{1,6})?|\.\d{1,6})(px|pt|pc|in|cm|mm|r?em|%)?$/);
	if (!match) {
		return null;
	}

	const unit = match[2] || 'px';
	if (unit === 'em' || unit === 'rem') {
		return parseFloat(match[1]) * fontSize;
	}

	return parseFloat(match[1]) * (unit === '%' ? fontSize / 100 : UNITS[unit]);
}

/**
 * @param {?string} style value of the attribute "style"
 * @returns {object} declarations
 */
export function parseDeclarations(style) {
	const declarations = Object.create(null);
	String(style || '').slice(0, 5000).split(';').forEach(declaration => {
		const separator = declaration.indexOf(':');
		if (separator > 0) {
			declarations[declaration.slice(0, separator).trim().toLowerCase()] =
				declaration.slice(separator + 1).replace(/!important/i, '').trim();
		}
	});

	return declarations;
}

/**
 * @param {object} css
 * @param {number} fontSize
 * @returns {object} properties of a text in pdfmake
 */
export function getTextStyle(css, fontSize) {
	const style = {};

	const color = parseColor(css.color);
	if (color) {
		style.color = color;
	}

	if (css['font-size']) {
		const factor = FONT_SIZES[css['font-size'].toLowerCase()];
		const size = factor ? factor * fontSize : parseLength(css['font-size'], fontSize);
		if (size) {
			style.fontSize = clamp(size, 1, MAX_FONT_SIZE);
		}
	}

	const weight = (css['font-weight'] || '').toLowerCase();
	if (weight) {
		style.bold = weight === 'bold' || weight === 'bolder' || parseInt(weight, 10) >= 600;
	}
	if (css['font-style']) {
		style.italics = /^(?:italic|oblique)/i.test(css['font-style']);
	}

	const decoration = (css['text-decoration'] || css['text-decoration-line'] || '').toLowerCase();
	if (decoration.includes('underline')) {
		style.decoration = 'underline';
	} else if (decoration.includes('line-through')) {
		style.decoration = 'lineThrough';
	} else if (decoration.includes('none')) {
		style.decoration = '';
	}

	return style;
}

/**
 * @param {object} css
 * @returns {?string} background color
 */
export function getBackground(css) {
	return parseColor(css['background-color'] || css.background);
}

/**
 * @param {?string} value value of "border" or "border-..."
 * @returns {?object} width and color
 */
export function parseBorder(value) {
	const border = String(value || '').toLowerCase();
	const width = border.match(/(?:^|\s)(\d{1,3}(?:\.\d{1,3})?)(px|pt)(?:\s|$)/);
	if (!width || parseFloat(width[1]) === 0 || !/(?:solid|dashed|dotted|double)/.test(border)) {
		return null;
	}
	const color = border.match(/rgba?\([^()]*\)|hsla?\([^()]*\)|#[\da-f]{3,8}/) || border.split(/\s+/).filter(part => COLOR_NAMES.has(part));

	return { width: Math.min(parseFloat(width[1]) * (width[2] === 'px' ? 0.75 : 1), 20), color: parseColor(color[0]) || 'black' };
}
