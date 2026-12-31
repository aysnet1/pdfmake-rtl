import assert from 'node:assert';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';

import pdfmakeInstance from '../../src/pdfmake.js';
import { VirtualFileSystem } from '../../src/virtual-fs.js';

const require = createRequire(import.meta.url);

const IMAGE = path.resolve('examples/images/sampleImage.jpg');
const FONT = 'fonts/Roboto/Roboto-Regular.ttf';

// new instance for every test, module pdfmake is a singleton
class PdfMake extends pdfmakeInstance.constructor {
	constructor() {
		super();
		this.virtualfs = new VirtualFileSystem();
		this.setFonts({ Roboto: { normal: FONT, bold: FONT, italics: FONT, bolditalics: FONT } });
	}
}

const pdfContains = (pdf, text) => {
	let position = 0;
	while ((position = pdf.indexOf('stream\n', position)) > -1) {
		const begin = position + 7;
		const end = pdf.indexOf('endstream', begin);
		try {
			if (zlib.inflateSync(pdf.subarray(begin, end)).includes(text)) {
				return true;
			}
		} catch {
			// stream is not compressed
		}
		position = end + 'endstream'.length;
	}
	return pdf.includes(text);
};

describe('Access policy', function () {
	let pdfmake;
	let servers;
	let requests;

	const listen = async handler => {
		const server = http.createServer((req, res) => {
			requests.push({ server, url: req.url, headers: req.headers });
			handler(req, res);
		});
		servers.push(server);
		await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
		return `http://127.0.0.1:${server.address().port}`;
	};

	const embed = src => ({ content: 'text', files: { file: { src } } });

	beforeEach(function () {
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		pdfmake = new PdfMake();
		servers = [];
		requests = [];
	});

	afterEach(function () {
		vi.restoreAllMocks();
		servers.forEach(server => {
			server.closeAllConnections();
			server.close();
		});
	});

	describe('URL', function () {
		it('should not send a request to a denied URL', async function () {
			const url = await listen((req, res) => res.end('INTERNAL'));
			pdfmake.setUrlAccessPolicy(url => url.startsWith('https://example.com/'));

			await assert.rejects(pdfmake.createPdf(embed(url)).getBuffer(), /Access to URL denied by resource access policy/);
			assert.equal(requests.length, 0);
		});

		it('should download an allowed URL', async function () {
			const url = await listen((req, res) => res.end('PUBLIC'));
			pdfmake.setUrlAccessPolicy(checked => checked.startsWith(url));

			assert.ok(pdfContains(await pdfmake.createPdf(embed(url + '/a')).getBuffer(), 'PUBLIC'));
		});

		it('should check the target of a redirect before requesting it', async function () {
			const internal = await listen((req, res) => res.end('INTERNAL'));
			const url = await listen((req, res) => res.writeHead(302, { location: internal }).end());
			pdfmake.setUrlAccessPolicy(checked => checked.startsWith(url));

			await assert.rejects(pdfmake.createPdf(embed(url)).getBuffer(), /Access to URL denied by resource access policy/);
			assert.equal(requests.length, 1);
		});

		it('should send headers only to the original origin', async function () {
			const foreign = await listen((req, res) => res.end('FOREIGN'));
			const url = await listen((req, res) => {
				res.writeHead(302, { location: req.url === '/start' ? '/next' : foreign }).end();
			});

			await pdfmake.createPdf(embed({ url: url + '/start', headers: { authorization: 'a', 'x-api-key': 'k' } })).getBuffer();

			assert.deepEqual(requests.map(request => request.headers['x-api-key']), ['k', 'k', undefined]);
			assert.deepEqual(requests.map(request => request.headers.authorization), ['a', 'a', undefined]);
		});

		it('should stop at a redirect loop', async function () {
			const url = await listen((req, res) => res.writeHead(302, { location: '/' }).end());

			await assert.rejects(pdfmake.createPdf(embed(url)).getBuffer(), /Too many redirects/);
		});

		it('should not share downloaded files between documents', async function () {
			const url = await listen((req, res) => res.end(req.headers['x-api-key'] ? 'PRIVATE' : 'PUBLIC'));

			await pdfmake.createPdf(embed({ url, headers: { 'x-api-key': 'k' } })).getBuffer();
			const pdf = await pdfmake.createPdf(embed(url)).getBuffer();

			assert.equal(requests.length, 2);
			assert.ok(pdfContains(pdf, 'PUBLIC'));
			assert.ok(!pdfContains(pdf, 'PRIVATE'));
		});

		it('should share downloaded files when caching is enabled', async function () {
			const url = await listen((req, res) => res.end('PUBLIC'));
			pdfmake.setUrlResourceCaching(true);

			await pdfmake.createPdf(embed(url)).getBuffer();
			await pdfmake.createPdf(embed(url)).getBuffer();

			assert.equal(requests.length, 1);
		});

		it('should send headers of fonts, images and attachments again for the next document', async function () {
			const files = { '/font': fs.readFileSync(FONT), '/image': fs.readFileSync(IMAGE), '/file': 'ATTACHED' };
			const url = await listen((req, res) => {
				res.writeHead(req.headers['x-api-key'] === 'k' ? 200 : 403).end(files[req.url]);
			});
			const from = file => ({ url: url + file, headers: { 'x-api-key': 'k' } });
			const font = from('/font');
			pdfmake.setFonts({ Roboto: { normal: font, bold: [font], italics: font, bolditalics: font } });
			const docDefinition = () => ({
				content: ['text', { image: 'photo', width: 50 }, { attachment: 'file' }],
				images: images,
				attachments: attachments
			});
			const images = { photo: from('/image') };
			const attachments = { file: { src: from('/file'), name: 'file.txt' } };

			await pdfmake.createPdf(docDefinition()).getBuffer();
			const pdf = await pdfmake.createPdf(docDefinition()).getBuffer();

			assert.equal(requests.length, 6);
			assert.ok(pdfContains(pdf, 'ATTACHED'));
		});
	});

	describe('local files', function () {
		const denied = /Access to local file denied by resource access policy/;
		const svg = href => `<svg width="50" height="50"><image href="${href}" width="50" height="50"/></svg>`;

		beforeEach(function () {
			pdfmake.setLocalAccessPolicy(file => file === FONT);
		});

		it('should deny embedded files, attachments and images', async function () {
			await assert.rejects(pdfmake.createPdf(embed('package.json')).getBuffer(), denied);
			await assert.rejects(pdfmake.createPdf({ content: { attachment: { src: 'package.json' } } }).getBuffer(), denied);
			await assert.rejects(pdfmake.createPdf({ content: { attachment: 'a' }, attachments: { a: { src: 'package.json' } } }).getBuffer(), denied);
			await assert.rejects(pdfmake.createPdf({ content: { image: IMAGE } }).getBuffer(), denied);
			await assert.rejects(pdfmake.createPdf({ content: { image: 'a' }, images: { a: IMAGE } }).getBuffer(), denied);
		});

		it('should deny images inside SVG', async function () {
			await assert.rejects(pdfmake.createPdf({ content: { svg: svg(IMAGE) } }).getBuffer(), denied);
			await assert.rejects(pdfmake.createPdf({ content: { svg: svg(IMAGE.replace('/examples', '\n /examples')) } }).getBuffer(), denied);
		});

		it('should deny fonts', async function () {
			pdfmake.setLocalAccessPolicy(() => false);

			await assert.rejects(pdfmake.createPdf({ content: 'text' }).getBuffer(), denied);
		});

		it('should allow data URL, binary data and files allowed by the policy', async function () {
			const dataUrl = 'data:image/jpeg;base64,' + fs.readFileSync(IMAGE).toString('base64');
			await pdfmake.createPdf({ content: ['text', { image: dataUrl }, { svg: svg(dataUrl) }] }).getBuffer();
			await pdfmake.createPdf(embed(Buffer.from('BINARY'))).getBuffer();

			pdfmake.setLocalAccessPolicy(() => true);
			await pdfmake.createPdf({ content: ['text', { image: IMAGE }, { svg: svg(IMAGE) }] }).getBuffer();
		});

		it('should require the policy to return true', async function () {
			pdfmake.setLocalAccessPolicy(async () => false);

			await assert.rejects(pdfmake.createPdf({ content: 'text' }).getBuffer(), denied);
		});
	});

	['README.md', 'SECURITY.md'].forEach(file => {
		it(`should work as documented in ${file}`, async function () {
			const example = fs.readFileSync(file, 'utf8').match(/```js\n((?:(?!```)[^])*setLocalAccessPolicy[^]*?)```/)[1];
			const packageRequire = name => name === 'pdfmake-rtl' ? pdfmake : require(name);
			packageRequire.resolve = name => require.resolve(name.replace('pdfmake-rtl', '../..'));
			new Function('require', example)(packageRequire);
			pdfmake.setFonts({ ...require('../../fonts/Roboto'), ...require('../../fonts/Cairo') });

			await pdfmake.createPdf({ content: ['text', 'مرحبا'] }).getBuffer();

			await assert.rejects(pdfmake.createPdf(embed('package.json')).getBuffer(), /Access to local file denied by resource access policy/);
			await assert.rejects(pdfmake.createPdf(embed('assets/../package.json')).getBuffer(), /Access to local file denied by resource access policy/);
			await assert.rejects(pdfmake.createPdf(embed('http://127.0.0.1/')).getBuffer(), /Access to URL denied by resource access policy/);
		});
	});

	it('should render SVG text with fonts of the document', async function () {
		const pdf = await pdfmake.createPdf({
			content: { svg: '<svg width="99" height="50"><text x="5" y="20" font-family="Roboto" font-weight="bold">text</text></svg>' }
		}).getBuffer();

		assert.ok(pdf.includes('+Roboto-Regular'));
	});

	it('should limit expansion of nested <use> in SVG', async function () {
		let defs = '<rect id="a0" width="1" height="1"/>';
		for (let i = 1; i <= 10; i++) {
			defs += `<g id="a${i}">${`<use href="#a${i - 1}"/>`.repeat(10)}</g>`;
		}

		await assert.rejects(pdfmake.createPdf({
			content: { svg: `<svg width="50" height="50"><defs>${defs}</defs><use href="#a10"/></svg>` }
		}).getBuffer(), /expansion limit exceeded/);
	});

	it('should validate type of the policy', function () {
		assert.throws(() => pdfmake.setUrlAccessPolicy('https://example.com'), /Function or undefined expected/);
		assert.throws(() => pdfmake.setLocalAccessPolicy(true), /Function or undefined expected/);
	});

	it('should warn only once when a policy is missing', async function () {
		await pdfmake.createPdf({ content: 'text' }).getBuffer();
		await pdfmake.createPdf({ content: 'text' }).getBuffer();

		assert.equal(console.warn.mock.calls.length, 2);
	});

	describe('expensive content', function () {
		const png = (width, height, data, colorType = 6) => {
			const chunk = (type, content) => {
				const body = Buffer.concat([Buffer.from(type), content]);
				const length = Buffer.alloc(4);
				length.writeUInt32BE(content.length);
				return Buffer.concat([length, body, Buffer.alloc(4)]);
			};
			const header = Buffer.alloc(13);
			header.writeUInt32BE(width, 0);
			header.writeUInt32BE(height, 4);
			header[8] = 8;
			header[9] = colorType;
			const file = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', data), chunk('IEND', Buffer.alloc(0))]);
			return `data:image/png;base64,${file.toString('base64')}`;
		};
		const pixels = (width, height) => zlib.deflateSync(Buffer.alloc((width * 4 + 1) * height));

		it('should accept transparent PNG', async function () {
			await pdfmake.createPdf({ content: { image: png(100, 100, pixels(100, 100)) } }).getBuffer();
		});

		it('should not unpack PNG which declares more pixels than it has', async function () {
			const image = png(20000, 20000, pixels(1, 1));
			await assert.rejects(pdfmake.createPdf({ content: { image } }).getBuffer(), /PNG image is not complete/);
		});

		it('should not unpack too large transparent PNG', async function () {
			const image = png(20000, 20000, Buffer.alloc(1600000));
			await assert.rejects(pdfmake.createPdf({ content: { image } }).getBuffer(), /too large \(20000x20000\)/);
		});

		it('should break very long word in short time', async function () {
			const started = Date.now();
			await pdfmake.createPdf({ content: 'a'.repeat(40000) }).getBuffer();
			assert(Date.now() - started < 8000); // more than a minute before
		}, 10000);
	});
});
