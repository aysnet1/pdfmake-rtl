/*
 * Draws the pages of a PDF as SVG, without a PDF viewer. It reads the drawing operators which pdfmake-rtl has written
 * into the document, so the picture is made from the PDF itself. Used by the live editor and by the build of the site.
 */
(function (root) {
	'use strict';

	const round = n => Math.round(n * 100) / 100;
	const escape = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
	const gray = v => `rgb(${Array(3).fill(Math.round(v * 255))})`;

	function color(values) {
		const v = values.map(Number);
		if (v.length === 1) {
			return gray(v[0]);
		}
		if (v.length === 4) {
			return `rgb(${v.slice(0, 3).map(c => Math.round(255 * (1 - c) * (1 - v[3])))})`;
		}
		return `rgb(${v.map(c => Math.round(c * 255))})`;
	}

	function bytesToString(bytes) {
		let result = '';
		for (let i = 0; i < bytes.length; i += 8192) {
			result += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
		}
		return result;
	}

	function content(ref) {
		const chunks = Array.isArray(ref.buffer) ? ref.buffer : [ref.buffer];
		return chunks.map(bytesToString).join('');
	}

	function toDataUrl(type, bytes) {
		return `data:${type};base64,${btoa(bytesToString(bytes))}`;
	}

	/** Stops of a shading which pdfkit has written as functions */
	function gradientStops(shading) {
		let fn = shading.Function;
		fn = fn.data || fn;
		const parts = fn.Functions ? fn.Functions.map(f => f.data || f) : [fn];
		const bounds = [0, ...(fn.Bounds || []), 1];
		const stops = parts.map((part, i) => [bounds[i], part.C0]);
		stops.push([1, parts[parts.length - 1].C1]);
		return stops.map(([offset, c]) => `<stop offset="${round(offset)}" stop-color="${color(Array.from(c))}"/>`).join('');
	}

	class PagePainter {
		constructor(doc, prefix) {
			this.doc = doc;
			this.prefix = prefix;
			this.defs = new Map();
			this.fonts = {};
			const known = [...Object.values(doc.fontCache || {}), ...Object.values(doc._fontFamilies || {}), doc._font];
			for (const item of known) {
				for (const font of item && item.id ? [item] : Object.values(item || {})) {
					if (font && font.id) {
						this.fonts[font.id] = font;
					}
				}
			}
			this.images = {};
			for (const [name, image] of Object.entries(doc._imageRegistry || {})) {
				const files = doc.virtualfs;
				this.images[image.label] = files && files.existsSync(name) ? files.readFileSync(name) : (doc.images && doc.images[name]) || name;
			}
		}

		define(key, create) {
			if (!this.defs.has(key)) {
				const id = `${this.prefix}${this.defs.size}`;
				this.defs.set(key, { id, markup: create(id) });
			}
			return this.defs.get(key).id;
		}

		glyph(font, subsetId) {
			return this.define(`${font.id}-${subsetId}`, id => {
				const glyph = font.font.getGlyph(font.subset.glyphs[subsetId]);
				const unit = 1000 / font.font.unitsPerEm;
				const path = glyph.path.commands.map(({ command, args }) => {
					const letter = { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' }[command];
					return letter + args.map(n => Math.round(n * unit)).join(' ');
				}).join('');
				return path ? `<path id="${id}" d="${path}"/>` : '';
			});
		}

		paint(source, resources, height) {
			const out = [];
			const first = { ctm: [1, 0, 0, 1, 0, 0], fill: '#000', stroke: '#000', width: 1, cap: 0, join: 0, miter: 10, dash: '', fa: 1, sa: 1, mode: 0, spacing: 0, scale: 100, clips: 0 };
			let state = first;
			const stack = [];
			let operands = [];
			let path = '';
			let point = [0, 0];
			let clip = null;
			let textMatrix = null;

			const matrix = () => `matrix(${state.ctm.map(n => Math.round(n * 1e4) / 1e4).join(' ')})`;
			const fillStyle = rule => ` fill="${state.fill}"${state.fa < 1 ? ` fill-opacity="${state.fa}"` : ''}${rule ? ' fill-rule="evenodd"' : ''}`;
			const strokeStyle = () => ` stroke="${state.stroke}" stroke-width="${round(state.width)}"` +
				(state.sa < 1 ? ` stroke-opacity="${state.sa}"` : '') +
				(state.cap ? ` stroke-linecap="${['butt', 'round', 'square'][state.cap]}"` : '') +
				(state.join ? ` stroke-linejoin="${['miter', 'round', 'bevel'][state.join]}"` : '') +
				(state.dash ? ` stroke-dasharray="${state.dash}"` : '');
			const draw = (fill, stroke, rule) => {
				if (path) {
					out.push(`<path transform="${matrix()}" d="${path}"${fill ? fillStyle(rule) : ' fill="none"'}${stroke ? strokeStyle() : ''}/>`);
				}
				path = '';
			};
			const setColor = (key, values) => {
				const name = values[values.length - 1];
				state[key] = typeof name === 'string' && name[0] === '/' ? this.pattern(name.slice(1), resources, state.ctm) : color(values);
			};

			const operators = {
				q: () => {
					stack.push(state);
					state = { ...state, clips: 0 };
				},
				Q: () => {
					out.push('</g>'.repeat(state.clips));
					state = stack.pop() || first;
				},
				cm: m => {
					const [a, b, c, d, e, f] = m.map(Number);
					const [A, B, C, D, E, F] = state.ctm;
					state.ctm = [a * A + b * C, a * B + b * D, c * A + d * C, c * B + d * D, e * A + f * C + E, e * B + f * D + F];
				},
				w: ([n]) => { state.width = +n; },
				J: ([n]) => { state.cap = +n; },
				j: ([n]) => { state.join = +n; },
				M: ([n]) => { state.miter = +n; },
				d: args => { state.dash = args[0].map(Number).join(' '); },
				m: ([x, y]) => { path += `M${round(x)} ${round(y)}`; point = [x, y]; },
				l: ([x, y]) => { path += `L${round(x)} ${round(y)}`; point = [x, y]; },
				c: p => { path += `C${p.map(round).join(' ')}`; point = p.slice(4); },
				v: p => { path += `C${[...point, ...p].map(round).join(' ')}`; point = p.slice(2); },
				h: () => { path += 'Z'; },
				re: ([x, y, w, h]) => { path += `M${round(x)} ${round(y)}h${round(w)}v${round(h)}h${round(-w)}Z`; },
				f: () => draw(true, false),
				'f*': () => draw(true, false, true),
				S: () => draw(false, true),
				B: () => draw(true, true),
				'B*': () => draw(true, true, true),
				W: () => { clip = ''; },
				'W*': () => { clip = ' clip-rule="evenodd"'; },
				n: () => {
					if (clip !== null && path) {
						const shape = `<path transform="${matrix()}" d="${path}"${clip}/>`;
						const id = this.define(shape, id => `<clipPath id="${id}">${shape}</clipPath>`);
						out.push(`<g clip-path="url(#${id})">`);
						state.clips++;
					}
					clip = null;
					path = '';
				},
				gs: ([name]) => {
					const gs = resources.ext_gstates[name.slice(1)];
					const data = (gs && gs.data) || {};
					state.fa = data.ca === undefined ? state.fa : data.ca;
					state.sa = data.CA === undefined ? state.sa : data.CA;
				},
				cs: () => {},
				CS: () => {},
				scn: v => setColor('fill', v),
				SCN: v => setColor('stroke', v),
				g: v => setColor('fill', v),
				G: v => setColor('stroke', v),
				rg: v => setColor('fill', v),
				RG: v => setColor('stroke', v),
				k: v => setColor('fill', v),
				K: v => setColor('stroke', v),
				BT: () => { textMatrix = [1, 0, 0, 1, 0, 0]; state.mode = 0; state.spacing = 0; state.scale = 100; },
				ET: () => {},
				Tm: m => { textMatrix = m.map(Number); },
				Tf: ([name, size]) => { state.font = this.fonts[name.slice(1)]; state.size = +size; },
				Tr: ([n]) => { state.mode = +n; },
				Tc: ([n]) => { state.spacing = +n; },
				Tz: ([n]) => { state.scale = +n; },
				TJ: ([items]) => this.text(items, state, textMatrix, out, matrix, fillStyle, strokeStyle),
				Do: ([name]) => this.object(name.slice(1), state, resources, out, matrix, height)
			};

			const token = /\[|\]|<([0-9A-Fa-f]*)>|\/[^\s/[\]<>()]+|[^\s/[\]<>()]+/g;
			let list = null;
			for (let match; (match = token.exec(source));) {
				const value = match[0];
				if (value === '[') {
					list = [];
				} else if (value === ']') {
					operands.push(list);
					list = null;
				} else if (list) {
					list.push(match[1] === undefined ? +value : match[1]);
				} else if (value[0] === '/' || /^[-+.\d]/.test(value)) {
					operands.push(value[0] === '/' ? value : +value);
				} else {
					if (operators[value]) {
						operators[value](operands);
					}
					operands = [];
				}
			}
			out.push('</g>'.repeat(state.clips + stack.reduce((sum, s) => sum + s.clips, 0)));
			return out.join('');
		}

		text(items, state, [a, b, c, d, e, f], out, matrix, fillStyle, strokeStyle) {
			const { font, size } = state;
			if (!font || state.mode === 3) {
				return;
			}
			const em = size / 1000;
			const style = (state.mode === 1 ? ' fill="none"' : fillStyle()) +
				(state.mode === 1 || state.mode === 2 ? strokeStyle().replace(/stroke-width="[^"]+"/, `stroke-width="${round(state.width / em)}"`) : '');
			let x = 0;
			let uses = '';
			let plain = '';
			const places = [];
			for (const item of items) {
				if (typeof item === 'number') {
					x -= item;
					continue;
				}
				const length = font.subset ? 4 : 2;
				for (let i = 0; i < item.length; i += length) {
					const code = parseInt(item.substr(i, length), 16);
					if (font.subset) {
						const id = this.glyph(font, code);
						uses += `<use href="#${id}" x="${Math.round(x)}"/>`;
						x += font.widths[code];
					} else {
						plain += String.fromCharCode(code);
						places.push(round(x * em));
						x += font.font.widthOfGlyph ? font.font.widthOfGlyph(font.font.encodeText(String.fromCharCode(code))[0] && font.font.glyphsForString(String.fromCharCode(code))[0]) : 500;
					}
					x += state.spacing / em;
				}
			}
			const k = state.scale / 100;
			if (plain) {
				const name = font.name || 'Helvetica';
				const family = /Courier/.test(name) ? 'monospace' : /Times/.test(name) ? 'serif' : 'Helvetica, Arial, sans-serif';
				out.push(`<g transform="${matrix()} matrix(${a * k} ${b} ${-c} ${-d} ${round(e)} ${round(f)})"><text font-family="${family}" font-size="${size}"` +
					`${/Bold/.test(name) ? ' font-weight="bold"' : ''}${/Oblique|Italic/.test(name) ? ' font-style="italic"' : ''} x="${places.join(' ')}"${style}>${escape(plain)}</text></g>`);
			} else {
				out.push(`<g transform="${matrix()} matrix(${[a * em * k, b * em * k, c * em, d * em].map(n => Math.round(n * 1e5) / 1e5).join(' ')} ${round(e)} ${round(f)})"${style}>${uses}</g>`);
			}
		}

		object(name, state, resources, out, matrix) {
			const image = this.images[name];
			if (image) {
				const url = image instanceof Uint8Array ? toDataUrl('image/png', image) : image.url || image;
				const id = this.define(name, id =>
					`<image id="${id}" href="${escape(url)}" width="1" height="1" preserveAspectRatio="none" transform="matrix(1 0 0 -1 0 1)"/>`
				);
				out.push(`<use href="#${id}" transform="${matrix()}"${state.fa < 1 ? ` opacity="${state.fa}"` : ''}/>`);
			}
		}

		pattern(name, resources, ctm) {
			const pattern = resources.patterns[name];
			const shading = pattern && pattern.data && pattern.data.Shading && (pattern.data.Shading.data || pattern.data.Shading);
			if (!shading) {
				return '#999';
			}
			const m = Array.from(pattern.data.Matrix || [1, 0, 0, 1, 0, 0]);
			const inverse = `matrix(${m.join(' ')})`;
			const c = Array.from(shading.Coords);
			const [A, B, C, D, E, F] = ctm;
			const det = A * D - B * C;
			const back = `matrix(${[D / det, -B / det, -C / det, A / det, (C * F - D * E) / det, (B * E - A * F) / det].join(' ')})`;
			const id = this.define(`${name}${back}`, id => {
				const common = `id="${id}" gradientUnits="userSpaceOnUse" gradientTransform="${back} ${inverse}"`;
				return shading.ShadingType === 3 ?
					`<radialGradient ${common} fx="${c[0]}" fy="${c[1]}" fr="${c[2]}" cx="${c[3]}" cy="${c[4]}" r="${c[5]}">${gradientStops(shading)}</radialGradient>` :
					`<linearGradient ${common} x1="${c[0]}" y1="${c[1]}" x2="${c[2]}" y2="${c[3]}">${gradientStops(shading)}</linearGradient>`;
			});
			return `url(#${id})`;
		}
	}

	let counter = 0;

	/**
	 * @param {object} doc result of `await pdfMake.createPdf(definition, { bufferPages: true }).getStream()`
	 * @param {string} prefix for ids inside of the SVG
	 * @returns {Array<{ width: number, height: number, svg: string }>}
	 */
	function draw(doc, prefix = `p${++counter}-`) {
		return doc._pageBuffer.map((page, i) => {
			const painter = new PagePainter(doc, `${prefix}${i}-`);
			const width = round(page.width);
			const height = round(page.height);
			const body = painter.paint(content(page.content), page, height);
			const defs = Array.from(painter.defs.values(), d => d.markup).join('');
			const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">` +
				`<defs>${defs}</defs><rect width="${width}" height="${height}" fill="#fff"/><g transform="matrix(1 0 0 -1 0 ${height})">${body}</g></svg>`;
			return { width, height, svg };
		});
	}

	/** Page and font of the examples which do not define their own */
	const withDefaults = doc => ({
		pageSize: { width: 320, height: 'auto' },
		pageMargins: 20,
		...doc,
		defaultStyle: { font: 'Cairo', ...doc.defaultStyle }
	});

	/** Files of the library which the code of an example needs, besides pdfmake.min.js and Cairo */
	const neededFiles = code => [
		...['markdown', 'html', 'latex'].filter(name => new RegExp(`\\b${name}\\s*\\(`).test(code)).map(name => `extensions/${name}.js`),
		...(/tiles\.png/.test(code) ? ['tiles.png'] : [])
	];

	/** Runs the code of an example, which has to define `doc` */
	const createDocument = (pdfMake, code) => {
		const { pdfMakeMarkdown, pdfMakeHtml, pdfMakeLatex } = root;
		pdfMake.contentTypes = undefined; // extensions of the previous example
		const doc = new Function('pdfMake', 'pdfmake', 'markdown', 'html', 'latex', `${code}\n;return doc;`)(pdfMake, pdfMake, pdfMakeMarkdown, pdfMakeHtml, pdfMakeLatex);
		return pdfMake.createPdf(withDefaults(doc), { bufferPages: true });
	};

	/** One small page, which stays in view while the code below it is edited */
	const isShort = pages => pages.length === 1 && pages[0].height < pages[0].width * 0.8;

	root.PdfPreview = { draw, neededFiles, createDocument, isShort };
})(typeof globalThis === 'object' ? globalThis : self);
