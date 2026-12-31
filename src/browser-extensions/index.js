import pdfmakeBase from '../base.js';
import OutputDocumentBrowser from './OutputDocumentBrowser.js';
import fs from 'fs';
import configurator from 'core-js/configurator.js';
import { registerStdFonts } from 'pdfkit';

// core-js: Polyfills will be used only if natives completely unavailable.
configurator({
	useNative: ['Promise']
});

let defaultClientFonts = {
	Roboto: {
		normal: 'Roboto-Regular.ttf',
		bold: 'Roboto-Medium.ttf',
		italics: 'Roboto-Italic.ttf',
		bolditalics: 'Roboto-MediumItalic.ttf'
	},
	Cairo: {
		normal: 'Cairo-Regular.ttf',
		bold: 'Cairo-Bold.ttf',
		italics: 'Cairo-Regular.ttf',
		bolditalics: 'Cairo-Bold.ttf'
	}
};

class pdfmake extends pdfmakeBase {
	constructor() {
		super();
		this.fonts = defaultClientFonts;
	}

	addFontContainer(fontContainer) {
		if (fontContainer.standardFonts) {
			registerStdFonts(...fontContainer.standardFonts);
		}
		if (fontContainer.vfs) {
			this.addVirtualFileSystem(fontContainer.vfs);
		}
		this.addFonts(fontContainer.fonts);
	}

	addVirtualFileSystem(vfs) {
		if (vfs === null || vfs === undefined) {
			throw new Error("Parameter 'vfs' is required.");
		}

		for (const filename of Object.keys(vfs)) {
			const file = vfs[filename];
			let data;
			let encoding;
			if (typeof file === 'object') {
				data = file.data;
				encoding = file.encoding || 'base64';
			} else {
				data = file;
				encoding = 'base64';
			}
			fs.writeFileSync(filename, data, encoding);
		}
	}

	_transformToDocument(doc) {
		return new OutputDocumentBrowser(doc);
	}
}

export default new pdfmake();
