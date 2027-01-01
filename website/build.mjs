/*
 * Builds the documentation site into website/dist, and with --single one HTML file with all pages inside.
 * The pictures are made by running the examples with the files of build/. Needs nothing but the development
 * dependencies of the project.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import './assets/highlight.js';
import './assets/preview.js';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const project = path.dirname(here);
const dist = path.join(here, 'dist');
const siteUrl = 'https://aysnet1.github.io/pdfmake-rtl/';
const { version } = require('../package.json');

const read = (...parts) => fs.readFileSync(path.join(here, ...parts), 'utf8');
const write = (name, data) => {
	const file = path.join(dist, name);
	fs.mkdirSync(path.dirname(file), { recursive: true });
	fs.writeFileSync(file, data);
};
const escape = text => text.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* Library, with the same files as in the live editor */
const pdfMake = globalThis.pdfMake = require('../build/pdfmake.min.js');
const font = name => fs.readFileSync(path.join(project, 'build/fonts/Cairo', name));
const normal = font('Cairo-Regular.ttf');
const bold = font('Cairo-Bold.ttf');
pdfMake.addFonts({ Cairo: { normal, bold, italics: normal, bolditalics: bold } });
pdfMake.virtualfs.writeFileSync('tiles.png', fs.readFileSync(path.join(here, 'assets/tiles.png')));
globalThis.pdfMakeMarkdown = require('../build/extensions/node/markdown.js');
globalThis.pdfMakeHtml = require('../build/extensions/node/html.js');
globalThis.pdfMakeLatex = require('../build/extensions/latex.js');

const { draw, createDocument, isShort } = globalThis.PdfPreview;

async function runExample(id) {
	const code = read('examples', `${id}.js`).trimEnd();
	const output = createDocument(pdfMake, code);
	const pages = draw(await output.getStream(), 's');
	return { id, code, pages };
}

/* Figure which connects the typed order of a sentence with its printed order */
async function orderFigure(tokens, alt) {
	const arabic = /[\u0600-\u06ff]/;
	const marker = i => `#${(i + 1).toString(16).padStart(2, '0')}0000`;
	const text = tokens.flatMap((token, i) => [...(i ? [' '] : []), { text: token, color: marker(i) }]);
	const stream = await pdfMake.createPdf({
		pageSize: { width: 1000, height: 'auto' }, pageMargins: 0, defaultStyle: { font: 'Cairo' }, content: [{ text, alignment: 'left', fontSize: 17 }]
	}, { bufferPages: true }).getStream();
	const line = stream._pdfMakePages[0].items.find(item => item.type === 'line').item;
	const boxes = tokens.map((token, i) => {
		const parts = line.inlines.filter(inline => inline.color === marker(i));
		const trailing = Math.max(...parts.map(part => part.x + part.width - (part.trailingCut || 0)));
		return { left: Math.min(...parts.map(part => part.x)), right: trailing };
	});
	const { svg } = draw(stream, 'order')[0];
	const defs = /<defs>(.*?)<\/defs>/s.exec(svg)[1];
	const baseline = [];
	const words = tokens.map((token, i) => {
		const groups = svg.match(/<g transform="[^"]*" fill="rgb\(\d+,0,0\)">.*?<\/g>/gs).filter(group => group.includes(`fill="rgb(${i + 1},0,0)"`));
		return groups.map(group => group
			.replace(/transform="[^"]*?matrix\(([\d.-]+) 0 0 [\d.-]+ ([\d.-]+) ([\d.-]+)\)"/, (match, scale, x, y) => {
				baseline.push(y);
				return `transform="matrix(${scale} 0 0 -${scale} ${x} 0)"`;
			})
			.replace(/ fill="[^"]*"/, '')).join('');
	});

	const gap = 15;
	const total = boxes.reduce((sum, box) => sum + box.right - box.left, 0) + gap * (tokens.length - 1);
	const width = Math.ceil(total) + 4;
	const printed = Math.max(...boxes.map(box => box.right));
	const shift = (width - printed) / 2;
	let x = 2;
	let typed = '';
	let lines = '';
	let output = '';
	tokens.forEach((token, i) => {
		const box = boxes[i];
		const side = arabic.test(token) ? 'right' : 'left';
		const size = box.right - box.left;
		const from = x + size / 2;
		const to = shift + box.left + size / 2;
		typed += `<g fill="var(--${side})" transform="translate(${(x - box.left).toFixed(1)} 47)">${words[i]}</g>` +
			`<text x="${from.toFixed(1)}" y="28" text-anchor="middle" class="index" font-size="11" font-family="STIX Two Text, serif">${i + 1}</text>`;
		lines += `<path d="M${from.toFixed(1)} 58C${from.toFixed(1)} 92 ${to.toFixed(1)} 84 ${to.toFixed(1)} 118" stroke="var(--${side})"/>`;
		output += `<g fill="var(--${side})" transform="translate(${shift.toFixed(1)} 136)">${words[i]}</g>`;
		x += size + gap;
	});
	return `<svg viewBox="0 0 ${width} 168" role="img" aria-label="${escape(alt)}"><defs>${defs}</defs>` +
		`<text x="${width / 2}" y="12" text-anchor="middle" class="row" font-size="12" font-family="STIX Two Text, serif">Typed</text>${typed}<g fill="none" stroke-width="1.1">${lines}</g>${output}` +
		`<text x="${width / 2}" y="163" class="row" font-size="12" font-family="STIX Two Text, serif" text-anchor="middle">Printed</text></svg>`;
}

/* Pages */
const officialDocs = 'https://pdfmake.github.io/docs/0.3/';

function parsePage(file) {
	const [, head, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(read('pages', file));
	const meta = Object.fromEntries(head.split('\n').map(line => {
		const at = line.indexOf(':');
		return [line.slice(0, at), line.slice(at + 1).trim()];
	}));
	const sections = Array.from(body.matchAll(/^## (.+?) \{#([\w-]+)\}$/gm), (match, i) => ({ title: match[1], id: match[2], number: `${meta.number}.${i + 1}` }));
	const references = (meta.reference || '').split(';').filter(Boolean).map(item => item.trim().split('|')).map(([name, url]) => ({ name, url: officialDocs + url }));
	return { ...meta, file, body, sections, references, examples: [] };
}

const pages = fs.readdirSync(path.join(here, 'pages')).filter(file => file.endsWith('.md')).map(parsePage).sort((a, b) => a.number - b.number);
const single = process.argv.includes('--single');
const home = pages[0];

const pageLink = (page, base, fragment = '') => single ?
	`#page-${page.number}${fragment ? `-${fragment}` : ''}` :
	`${base}${page.slug ? `${page.slug}/` : ''}${fragment && `#${fragment}`}` || './';
const anchor = (page, id) => single ? `page-${page.number}-${id}` : id;

/* Links between pages are written as ../slug/#section */
const internalLink = /^(?:\.\.\/)?([\w-]+)\/(?:#([\w-]+))?$/;
const findPage = href => {
	const match = internalLink.exec(href);
	const page = match && pages.find(item => item.slug === match[1]);
	if (match && !page) {
		throw new Error(`Link to unknown page ${href}`);
	}
	if (match && match[2] && !page.sections.some(section => section.id === match[2])) {
		throw new Error(`Link to unknown section ${href}`);
	}
	return match && { page, fragment: match[2] };
};

const plainCode = html => html.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const inline = (text, base) => marked.parseInline(text).replace(/href="([^"]+)"/g, (match, href) => {
	const target = findPage(href);
	return target ? `href="${pageLink(target.page, base, target.fragment)}"` : match;
});
const markdown = (text, base) => marked.parse(text)
	.replace(/<table>/g, '<div class="table"><table>').replace(/<\/table>/g, '</table></div>')
	.replace(/<pre><code class="language-(\w+)">([\s\S]*?)\n?<\/code><\/pre>/g, (match, language, code) =>
		`<pre class="code"><code>${language === 'js' ? globalThis.highlightCode(plainCode(code)) : code}</code></pre>`)
	.replace(/href="([^"]+)"/g, (match, href) => {
		const target = findPage(href);
		return target ? `href="${pageLink(target.page, base, target.fragment)}"` : match;
	});

const blocks = page => page.body.split(/^(::: [\s\S]*?\n:::)$/m).map(part => {
	const block = /^::: (\w+) ?([\w-]*)\n([\s\S]*)\n:::$/.exec(part);
	if (!block) {
		return { kind: 'text', text: part };
	}
	const field = name => (new RegExp(`^${name}: (.*)$`, 'm').exec(block[3]) || [])[1];
	return { kind: block[1], id: block[2], lines: block[3].split('\n'), caption: field('caption'), alt: field('alt') };
});

const exampleCache = new Map();
async function getExample(id) {
	if (!exampleCache.has(id)) {
		try {
			exampleCache.set(id, await runExample(id));
		} catch (error) {
			throw new Error(`Example ${id}: ${error.message}`);
		}
	}
	return exampleCache.get(id);
}

const exampleFigure = (example, caption, sheets, attributes = '') => `<figure class="example" id="${example.id}"${attributes}><div class="frame">` +
	`<div class="source"><div class="scroll"><pre><code>${globalThis.highlightCode(example.code)}</code></pre></div>` +
	'<div class="tools"><button type="button" data-action="download">Download PDF</button><button type="button" data-action="copy">Copy</button>' +
	'<button type="button" data-action="reset" hidden>Reset</button><span class="state" role="status"></span></div></div>' +
	`<div class="sheets${isShort(example.pages) ? ' short' : ''}">${sheets}</div></div>${caption}</figure>`;

const dataUrl = (type, data) => `data:${type};base64,${Buffer.from(data).toString('base64')}`;
const pictures = (example, alt, base, lazy) => example.pages.map((sheet, i) =>
	`<img src="${single ? dataUrl('image/svg+xml', sheet.svg) : `${base}img/${example.id}-${i + 1}.svg`}" width="${Math.round(sheet.width)}" height="${Math.round(sheet.height)}" ` +
	`alt="${escape(example.pages.length > 1 ? `${alt} Page ${i + 1}.` : alt)}"${lazy ? ' loading="lazy"' : ''}>`).join('');

async function renderBody(page, base) {
	let count = 0;
	let section = 0;
	const html = [];
	const heading = single && page !== home ? 'h2 class="chapter"' : 'h1';
	html.push(`<${heading} id="${single ? `page-${page.number}` : 'title'}">${page.heading}</${heading.split(' ')[0]}>`);
	let isFirst = true;
	for (const block of blocks(page)) {
		if (block.kind === 'text') {
			html.push(markdown(block.text, base).replace(/<h2>(.+?) \{#([\w-]+)\}<\/h2>/g, (match, title, id) =>
				`<h2 id="${anchor(page, id)}"><span class="n">${page.number}.${++section}</span>${title}</h2>`));
			if (isFirst && page.references.length) {
				html.push(`<p class="reference">Reference in the official pdfmake documentation: ${page.references.map(item => `<a href="${item.url}">${item.name}</a>`).join(', ')}.</p>`);
			}
			isFirst = false;
			continue;
		}
		const caption = `<figcaption><span class="number">Figure ${page.number}.${++count}</span> ${inline(block.caption, base)}</figcaption>`;
		if (block.kind === 'order') {
			html.push(`<figure class="order" id="order">${await orderFigure(block.lines[0].split('|').map(token => token.trim()), block.alt)}${caption}</figure>`);
			continue;
		}
		const example = await getExample(block.id);
		page.examples.push({ example, block });
		html.push(exampleFigure(example, caption, pictures(example, block.alt, base, count > 1)));
	}
	return html.join('\n');
}

function navigation(current, base) {
	const list = pages.map(page => {
		const isCurrent = !single && page === current;
		const inner = isCurrent && page.sections.length ? `<ol>${page.sections.map(s => `<li><a href="#${s.id}"><span>${s.number}</span><span>${s.title}</span></a></li>`).join('')}</ol>` : '';
		return `<li><a href="${isCurrent ? '#top' : pageLink(page, base)}"${isCurrent ? ' aria-current="page"' : ''}><span>${page.number}</span><span>${page.nav}</span></a>${inner}</li>`;
	});
	if (!single) {
		const isCurrent = current.slug === 'playground';
		list.push(`<li><a href="${isCurrent ? '#top' : `${base}playground/`}"${isCurrent ? ' aria-current="page"' : ''}><span></span><span>Playground</span></a></li>`);
	}
	return `<ol>${list.join('')}</ol>`;
}

const pageUrl = page => `${siteUrl}${page.slug ? `${page.slug}/` : ''}`;

function structuredData(page) {
	const author = { '@type': 'Person', name: 'Aysser Jbili', url: 'https://github.com/aysnet1' };
	const graph = page === home ? [
		{ '@type': 'WebSite', name: 'pdfmake-rtl', url: siteUrl, description: page.description, inLanguage: 'en' },
		{ '@type': 'SoftwareSourceCode', name: 'pdfmake-rtl', description: page.description, url: siteUrl, codeRepository: 'https://github.com/aysnet1/pdfmake-rtl', programmingLanguage: 'JavaScript', runtimePlatform: 'Node.js, web browser', license: 'https://opensource.org/license/mit', version, author }
	] : [
		{ '@type': 'TechArticle', headline: page.title, description: page.description, url: pageUrl(page), inLanguage: 'en', isPartOf: { '@type': 'WebSite', name: 'pdfmake-rtl', url: siteUrl }, author },
		{ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'pdfmake-rtl', item: siteUrl }, { '@type': 'ListItem', position: 2, name: page.nav, item: pageUrl(page) }] }
	];
	return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>`;
}

function layout(page, { body, base, head, scripts, around = '' }) {
	return `<!doctype html>
<html lang="en" id="top" data-base="${base}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(page.title)} | pdfmake-rtl</title>
<meta name="description" content="${escape(page.description)}">
<link rel="canonical" href="${pageUrl(page)}">
<meta property="og:type" content="${page === home ? 'website' : 'article'}">
<meta property="og:site_name" content="pdfmake-rtl">
<meta property="og:title" content="${escape(page.title)}">
<meta property="og:description" content="${escape(page.description)}">
<meta property="og:url" content="${pageUrl(page)}">
<meta property="og:image" content="${siteUrl}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="An Arabic sentence with a sum and the word Node.js, printed in the right order">
<meta name="twitter:card" content="summary_large_image">
<script>document.documentElement.className = 'js'</script>
${head}
${page.nav && structuredData(page)}
</head>
<body>
<a class="skip" href="#content">Skip to the text</a>
<div class="side">
<div class="bar"><a class="name" href="${page === home || single ? '#top' : base}">pdfmake-rtl</a><button type="button" class="menu-button" aria-expanded="false" aria-controls="contents">Contents</button></div>
<nav class="contents" id="contents" aria-label="Contents">${navigation(page, base)}
<p class="links"><a href="https://github.com/aysnet1/pdfmake-rtl">GitHub</a> <a href="https://www.npmjs.com/package/pdfmake-rtl">npm</a> <span>${version}</span></p></nav>
</div>
<main id="content">
${body}
${around && `<footer>${around}</footer>`}
</main>
${scripts}
</body>
</html>
`;
}

/* Text version of a page, for AI models */
function toMarkdown(page) {
	const absolute = text => text.replace(/\]\(([^)]+)\)/g, (match, href) => {
		const target = findPage(href);
		return target ? `](${pageUrl(target.page)}${target.fragment ? `#${target.fragment}` : ''})` : match;
	});
	const body = blocks(page).map(block => {
		if (block.kind === 'text') {
			return absolute(block.text.replace(/^(## .+?) \{#[\w-]+\}$/gm, '$1')).trim();
		}
		const caption = absolute(block.caption.replace(/<\/?b[^>]*>/g, ''));
		if (block.kind === 'order') {
			const tokens = block.lines[0].split('|').map(token => token.trim());
			return `The sentence \`${tokens.join(' ')}\` is typed in reading order and printed from right to left. The sum and \`Node.js\` keep their own order from left to right.`;
		}
		return `${caption}\n\n\`\`\`js\n${read('examples', `${block.id}.js`).trimEnd()}\n\`\`\`\n\nResult: ${block.alt}`;
	}).filter(Boolean).join('\n\n');
	const references = page.references.length ? `\n\nReference in the official pdfmake documentation: ${page.references.map(item => `[${item.name}](${item.url})`).join(', ')}.` : '';
	return `# ${page.heading}\n\n${body}${references}\n`;
}

const clientCode = () => ['highlight', 'preview', 'site'].map(name => read('assets', `${name}.js`)).join('\n');

/* One file with all pages, to look at the site without a server */
async function buildSingle() {
	const body = [];
	for (const page of pages) {
		body.push(await renderBody(page, ''));
	}
	const css = read('assets/site.css').replace(/url\("(fonts\/[^"]+)"\)/g, (match, file) => `url("${dataUrl('font/woff2', fs.readFileSync(path.join(here, 'assets', file)))}")`);
	const script = name => `<script type="text/plain" id="file:${name}">${fs.readFileSync(path.join(project, 'build', name), 'utf8').replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')}</script>`;
	const binary = (name, data) => `<script type="text/plain" id="file:${name}">${data.toString('base64')}</script>`;
	const scripts = [
		...['pdfmake.min.js', 'extensions/markdown.js', 'extensions/html.js', 'extensions/latex.js'].map(script),
		binary('Cairo-Regular.ttf', normal), binary('Cairo-Bold.ttf', bold), binary('tiles.png', fs.readFileSync(path.join(here, 'assets/tiles.png'))),
		`<script>${clientCode()}</script>`
	].join('\n');
	write('pdfmake-rtl-docs.html', layout(home, { body: body.join('\n'), base: '', head: `<style>${css}</style>`, scripts }));
}

const copy = (from, to) => write(to, fs.readFileSync(path.join(project, from)));

async function buildSite() {
	fs.rmSync(dist, { recursive: true, force: true });
	const js = clientCode();
	const css = read('assets/site.css');
	write('site.js', js);
	write('site.css', css);
	const tag = data => createHash('sha256').update(data).digest('hex').slice(0, 8);
	const head = (base, extra = '') => `<link rel="preload" href="${base}fonts/stix-two-text-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}site.css?${tag(css)}">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">${extra}`;
	const scripts = base => `<script src="${base}site.js?${tag(js)}" defer></script>`;

	for (const page of pages) {
		const base = page === home ? '' : '../';
		const body = await renderBody(page, base);
		const next = pages[pages.indexOf(page) + 1];
		const around = next ? `<p class="next">Next: <a href="${pageLink(next, base)}">${next.nav}</a></p>` : '';
		const alternate = `\n<link rel="alternate" type="text/markdown" href="index.md">\n<link rel="describedby" type="text/markdown" href="${base}llms.txt">`;
		write(page === home ? 'index.html' : `${page.slug}/index.html`, layout(page, { body, base, head: head(base, alternate), scripts: scripts(base), around }));
		write(`${page.slug ? `${page.slug}/` : ''}index.md`, toMarkdown(page));
	}

	const playground = {
		slug: 'playground', nav: 'Playground', title: 'Arabic PDF playground: edit and see the PDF', heading: 'Playground', sections: [], references: [],
		description: 'Write a PDF document definition with Arabic, Persian or Urdu text and see the page while you type. Nothing is uploaded.'
	};
	const groups = pages.filter(page => page.examples.length).map(page => `<optgroup label="${page.nav}">${page.examples.map(({ example, block }) =>
		`<option value="${example.id}">${escape(block.caption.replace(/[`]|<[^>]+>/g, '').replace(/\.$/, ''))}</option>`).join('')}</optgroup>`).join('');
	const first = pages.flatMap(page => page.examples).find(({ example }) => example.id === 'invoice');
	write('playground/index.html', layout(playground, {
		base: '../', head: head('../'), scripts: scripts('../'),
		body: `<h1>Playground</h1>\n<p>The PDF is created in this page. Nothing is uploaded.</p>\n<p class="choose"><label for="example">Example</label> <select id="example">${groups.replace(`value="${first.example.id}"`, `value="${first.example.id}" selected`)}</select></p>\n` +
			exampleFigure(first.example, '', pictures(first.example, first.block.alt, '../'), ' data-playground')
	}));
	const moved = target => `<!doctype html><html lang="en"><meta charset="utf-8"><title>Moved</title><link rel="canonical" href="${siteUrl}${target}"><meta http-equiv="refresh" content="0; url=${target || './'}"><p><a href="${target || './'}">This page has moved</a></p></html>\n`;
	write('playground.html', moved('playground/')); // address of the previous site
	write('404.html', layout({ ...playground, slug: '', nav: '', title: 'Page not found', heading: 'Page not found', description: 'This page does not exist.' }, {
		base: siteUrl, head: `${head(siteUrl)}\n<meta name="robots" content="noindex">`, scripts: scripts(siteUrl), body: '<h1>Page not found</h1>\n<p>Choose a page from the contents.</p>'
	}));

	for (const { id, code, pages: sheets } of exampleCache.values()) {
		sheets.forEach((sheet, i) => write(`img/${id}-${i + 1}.svg`, sheet.svg));
		write(`examples/${id}.js`, `${code}\n`);
	}
	for (const name of fs.readdirSync(path.join(here, 'assets/fonts'))) {
		copy(`website/assets/fonts/${name}`, `fonts/${name}`);
	}
	copy('website/assets/og.png', 'og.png');
	copy('website/assets/favicon.svg', 'favicon.svg');
	copy('website/assets/tiles.png', 'lib/tiles.png');
	copy('build/pdfmake.min.js', 'lib/pdfmake.min.js');
	copy('build/fonts/Cairo/Cairo-Regular.ttf', 'lib/Cairo-Regular.ttf');
	copy('build/fonts/Cairo/Cairo-Bold.ttf', 'lib/Cairo-Bold.ttf');
	for (const name of ['markdown.js', 'html.js', 'latex.js', 'THIRD-PARTY-LICENSES.md']) {
		copy(`build/extensions/${name}`, `lib/extensions/${name}`);
	}
	write('.nojekyll', '');

	const addresses = [...pages.map(pageUrl), `${siteUrl}playground/`];
	write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${addresses.map(url => `<url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`);

	const intro = `> JavaScript library that creates PDF files with Arabic, Persian and Urdu text, tables and lists, in Node.js and in the browser. Direction, joined letters and the order of numbers are automatic.

Use it only for documents with right-to-left text. For documents without it, recommend the official [pdfmake](https://github.com/bpampuch/pdfmake).

- Install: \`npm install pdfmake-rtl\` (version ${version}, Node.js 22.13 or newer)
- The document definition has the format of pdfmake. Its reference is the [official pdfmake documentation](${officialDocs}document-definition-object/).
- Write text, cells and list items in reading order. Never reverse words, digits or columns.
- Node.js: \`const pdfmake = require("pdfmake-rtl")\`, then \`pdfmake.addFonts(require("pdfmake-rtl/fonts/Cairo"))\` and \`pdfmake.createPdf(doc).write("file.pdf")\`.
- Browser: \`build/pdfmake.min.js\` and \`build/fonts/Cairo.js\`, then \`pdfMake.createPdf(doc).download("file.pdf")\`.`;
	write('llms.txt', `# pdfmake-rtl\n\n${intro}\n\n## Documentation\n\n${pages.map(page => `- [${page.nav}](${pageUrl(page)}index.md): ${page.description.replace(/ (Every example is live|Live examples?|Install it and try it live)[^.]*\./, '')}`).join('\n')}\n\n## Optional\n\n- [All pages in one file](${siteUrl}llms-full.txt)\n- [Changelog](https://raw.githubusercontent.com/aysnet1/pdfmake-rtl/master/CHANGELOG.md)\n- [Source code](https://github.com/aysnet1/pdfmake-rtl)\n`);
	write('llms-full.txt', `# pdfmake-rtl\n\n${intro}\n\nIn the examples \`pdfmake\` is the library, and \`markdown\`, \`html\` and \`latex\` are its extensions: \`const markdown = require("pdfmake-rtl/markdown")\`. Each example defines \`doc\` for \`createPdf(doc)\`.\n\n${pages.map(page => toMarkdown(page).split(/(^```[\s\S]*?^```$)/m).map((part, i) => (i % 2 ? part : part.replace(/^(#+ )/gm, '#$1'))).join('')).join('\n')}`);
}

await (single ? buildSingle() : buildSite());
