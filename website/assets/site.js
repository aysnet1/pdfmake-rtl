/* Menu and live examples. The library is loaded when the first example is edited or downloaded. */
(() => {
	'use strict';

	const root = document.documentElement;
	const base = root.dataset.base || '';
	const menu = document.querySelector('.menu-button');

	menu.addEventListener('click', () => {
		const open = document.body.classList.toggle('menu-open');
		menu.setAttribute('aria-expanded', open);
	});
	document.querySelector('.contents').addEventListener('click', event => {
		if (event.target.closest('a')) {
			document.body.classList.remove('menu-open');
			menu.setAttribute('aria-expanded', false);
		}
	});

	// Files which are embedded in the page have an element with the id "file:name"
	const embedded = name => document.getElementById(`file:${name}`);

	const addScript = name => new Promise((resolve, reject) => {
		const script = document.createElement('script');
		const source = embedded(name);
		if (source) {
			script.textContent = source.textContent;
			document.head.append(script);
			resolve();
			return;
		}
		script.src = `${base}lib/${name}`;
		script.onload = resolve;
		script.onerror = () => reject(new Error(`${name} could not be loaded. Check the connection and try again.`));
		document.head.append(script);
	});

	const readFile = async name => {
		const source = embedded(name);
		if (source) {
			return Uint8Array.from(atob(source.textContent.trim()), c => c.charCodeAt(0));
		}
		const response = await fetch(`${base}lib/${name}`);
		if (!response.ok) {
			throw new Error(`${name} could not be loaded.`);
		}
		return response.arrayBuffer();
	};

	let library = null;
	const loadLibrary = () => {
		library = library || (async () => {
			const [normal, bold] = await Promise.all([
				readFile('Cairo-Regular.ttf'),
				readFile('Cairo-Bold.ttf'),
				addScript('pdfmake.min.js')
			]);
			window.pdfMake.addFonts({ Cairo: { normal, bold, italics: normal, bolditalics: bold } });
			return window.pdfMake;
		})();
		library.catch(() => { library = null; });
		return library;
	};

	const loaded = {};
	const loadFile = name => {
		loaded[name] = loaded[name] || (name.endsWith('.js') ?
			addScript(name) :
			readFile(name).then(data => window.pdfMake.virtualfs.writeFileSync(name, new Uint8Array(data))));
		loaded[name].catch(() => { delete loaded[name]; });
		return loaded[name];
	};

	const createDocument = async code => {
		const pdfMake = await loadLibrary();
		await Promise.all(window.PdfPreview.neededFiles(code).map(loadFile));
		return window.PdfPreview.createDocument(pdfMake, code);
	};

	for (const figure of document.querySelectorAll('.example')) {
		const pre = figure.querySelector('pre');
		const sheets = figure.querySelector('.sheets');
		const state = figure.querySelector('.state');
		const reset = figure.querySelector('[data-action=reset]');
		let original = pre.textContent;
		let originalSheets = sheets.innerHTML;
		let originalClass = sheets.className;

		const editor = document.createElement('textarea');
		editor.value = original;
		editor.spellcheck = false;
		editor.autocapitalize = 'off';
		editor.autocomplete = 'off';
		editor.setAttribute('autocorrect', 'off');
		const number = figure.querySelector('.number');
		editor.setAttribute('aria-label', number ? `Code of ${number.textContent}` : 'Code');
		pre.after(editor);
		pre.setAttribute('aria-hidden', 'true');

		const say = (text, isError) => {
			state.textContent = text;
			state.classList.toggle('error', Boolean(isError));
		};

		let run = 0;
		let timer;
		const draw = async () => {
			const current = ++run;
			try {
				if (!window.pdfMake) {
					say('Loading the library');
				}
				const output = await createDocument(editor.value);
				const stream = await output.getStream();
				const pages = window.PdfPreview.draw(stream);
				if (current === run) {
					sheets.innerHTML = pages.map((page, i) => page.svg.replace('<svg ', `<svg role="img" aria-label="Preview of the PDF, page ${i + 1} of ${pages.length}" `)).join('');
					sheets.classList.toggle('short', window.PdfPreview.isShort(pages));
					say('');
				}
			} catch (error) {
				if (current === run) {
					say(error.message, true);
				}
			}
		};

		editor.addEventListener('focus', () => loadLibrary().catch(() => {}), { once: true });
		// A text field has one direction for the whole line, so the coloured code follows it while it is edited
		editor.addEventListener('focus', () => pre.classList.add('editing'));
		editor.addEventListener('blur', () => pre.classList.remove('editing'));
		editor.addEventListener('input', () => {
			pre.innerHTML = window.highlightCode(editor.value) + '\n';
			reset.hidden = editor.value === original;
			clearTimeout(timer);
			timer = setTimeout(draw, 300);
		});
		editor.addEventListener('keydown', event => {
			if (event.key === 'Enter' && !event.isComposing) {
				const line = editor.value.slice(0, editor.selectionStart).split('\n').pop();
				const indent = /^\s*/.exec(line)[0];
				if (indent) {
					event.preventDefault();
					editor.setRangeText(`\n${indent}`, editor.selectionStart, editor.selectionEnd, 'end');
					editor.dispatchEvent(new Event('input'));
				}
			}
		});

		const actions = {
			reset() {
				clearTimeout(timer);
				run++;
				editor.value = original;
				pre.innerHTML = window.highlightCode(original);
				sheets.innerHTML = originalSheets;
				sheets.className = originalClass;
				reset.hidden = true;
				say('');
			},
			async copy() {
				try {
					await navigator.clipboard.writeText(editor.value);
				} catch {
					editor.select();
					document.execCommand('copy');
				}
				say('Copied');
				setTimeout(() => state.textContent === 'Copied' && say(''), 1500);
			},
			async download() {
				try {
					say('Creating the PDF');
					const output = await createDocument(editor.value);
					await output.download(`${figure.id}.pdf`);
					say('');
				} catch (error) {
					say(error.message, true);
				}
			}
		};
		figure.addEventListener('click', event => {
			const button = event.target.closest('[data-action]');
			if (button) {
				actions[button.dataset.action]();
			}
		});
		if ('playground' in figure.dataset) {
			const select = document.getElementById('example');
			const names = Array.from(select.options, option => option.value);
			const show = async () => {
				const name = select.value;
				const isCurrent = () => name === select.value; // another example can be selected during the loading
				try {
					const response = await fetch(`${base}examples/${name}.js`);
					if (!response.ok) {
						throw new Error('The example could not be loaded.');
					}
					const code = (await response.text()).trimEnd();
					if (!isCurrent()) {
						return;
					}
					original = code;
					originalSheets = '';
					figure.id = name;
					actions.reset();
					await draw();
					if (isCurrent() && editor.value === original) {
						originalSheets = sheets.innerHTML;
						originalClass = sheets.className;
					}
				} catch (error) {
					if (isCurrent()) {
						say(error.message, true);
					}
				}
			};
			const openAddress = () => {
				const name = location.hash.slice(1);
				if (names.includes(name) && name !== figure.id) {
					select.value = name;
					show();
				}
			};
			select.addEventListener('change', () => {
				history.replaceState(null, '', `#${select.value}`);
				show();
			});
			window.addEventListener('hashchange', openAddress);
			openAddress();
		}
		figure.classList.add('live');
	}
})();
