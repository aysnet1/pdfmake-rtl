/**
 * Default look. Sizes are relative to the font size of the document. Margins are [left, top, right, bottom].
 *
 * @param {number} fontSize
 * @param {string} color main color
 * @returns {object}
 */
export default function getDefaultStyles(fontSize, color) {
	const em = value => Math.round(value * fontSize * 10) / 10;

	return {
		h1: { fontSize: em(1.75), bold: true, color: color, margin: [0, em(0.3), 0, em(0.5)] },
		h2: { fontSize: em(1.4), bold: true, color: color, margin: [0, em(0.7), 0, em(0.4)] },
		h3: { fontSize: em(1.2), bold: true, color: color, margin: [0, em(0.5), 0, em(0.3)] },
		h4: { fontSize: em(1.05), bold: true, color: color, margin: [0, em(0.4), 0, em(0.2)] },
		h5: { bold: true, margin: [0, em(0.4), 0, em(0.2)] },
		h6: { bold: true, color: '#607d8b', margin: [0, em(0.4), 0, em(0.2)] },
		p: { margin: [0, 0, 0, em(0.6)] },
		ul: { margin: [0, 0, 0, em(0.6)] },
		ol: { margin: [0, 0, 0, em(0.6)] },
		li: { margin: [0, 0, 0, em(0.15)] },
		dt: { bold: true },
		dd: { margin: [em(1.5), 0, em(1.5), em(0.4)] },
		a: { color: '#1565c0', decoration: 'underline' },
		strong: { bold: true },
		// there is no italic Arabic writing, so emphasized Arabic text differs by color
		em: { italics: true },
		emArabic: { color: color },
		mark: { background: '#fff3a3' },
		small: { fontSize: em(0.83) },
		code: { background: '#eceff1', fontSize: em(0.9) },
		pre: { fontSize: em(0.85), color: '#24292f', fillColor: '#f3f4f6', margin: [0, em(0.1), 0, em(0.8)] },
		blockquote: { color: '#444444', fillColor: '#eef4fa', borderColor: color, margin: [0, em(0.1), 0, em(0.8)] },
		table: { borderColor: '#b0bec5', stripeColor: '#f5f8fb', margin: [0, em(0.2), 0, em(0.9)] },
		th: { bold: true, color: 'white', fillColor: color, alignment: 'center' },
		td: {},
		caption: { bold: true, alignment: 'center', margin: [0, 0, 0, em(0.3)] },
		figcaption: { fontSize: em(0.88), color: '#607d8b', alignment: 'center', margin: [0, em(0.2), 0, em(0.8)] },
		hr: { color: '#b0bec5', margin: [0, em(0.3), 0, em(0.8)] },
		img: { margin: [0, em(0.2), 0, em(0.6)] },
		math: { margin: [0, em(0.3), 0, em(0.8)] }
	};
}
