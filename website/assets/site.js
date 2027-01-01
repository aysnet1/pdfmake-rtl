/* Contents, search, colours and live examples. The library is loaded when the first example is edited or downloaded. */
(() => {
	'use strict';

	const root = document.documentElement;
	const base = root.dataset.base || '';
	const body = document.body;
	const phone = window.matchMedia('(max-width: 61.99rem)');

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

	/* Contents and search */
	const contents = document.querySelector('.contents');
	const menu = document.querySelector('.menu-button');
	const search = contents.querySelector('input');
	const results = contents.querySelector('.results');
	const showMenu = open => {
		body.classList.toggle('menu-open', open);
		menu.setAttribute('aria-expanded', open);
	};
	menu.addEventListener('click', () => showMenu(!body.classList.contains('menu-open')));
	document.addEventListener('keydown', event => {
		if (event.key === 'Escape' && body.classList.contains('menu-open')) {
			showMenu(false);
			menu.focus();
		}
	});
	contents.addEventListener('click', event => {
		if (event.target.closest('a')) {
			showMenu(false);
			search.value = '';
			results.textContent = '';
		}
	});

	let entries = null;
	const loadEntries = async () => {
		const source = embedded('search.json');
		const list = source ? JSON.parse(source.textContent) : await (await fetch(`${base}search.json`)).json();
		return list.map(([title, page, href, words]) => ({ title, page, href: source ? href : base + href, name: title.toLowerCase(), text: `${title} ${page} ${words}`.toLowerCase() }));
	};
	search.addEventListener('input', async () => {
		entries = entries || loadEntries();
		const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
		let found = [];
		try {
			found = (await entries).filter(entry => words.length && words.every(word => entry.text.includes(word)));
		} catch {
			entries = null;
		}
		const inTitle = entry => words.every(word => entry.name.includes(word));
		found.sort((a, b) => inTitle(b) - inTitle(a));
		const items = found.slice(0, 12).map(entry => {
			const item = document.createElement('li');
			const link = document.createElement('a');
			link.href = entry.href;
			link.textContent = entry.title;
			if (entry.page !== entry.title) {
				link.append(Object.assign(document.createElement('small'), { textContent: entry.page }));
			}
			item.append(link);
			return item;
		});
		if (words.length && !items.length) {
			items.push(Object.assign(document.createElement('li'), { className: 'none', textContent: 'Nothing found. Try one word, like table or font.' }));
		}
		results.replaceChildren(...items);
	});
	search.addEventListener('keydown', event => {
		const first = results.querySelector('a');
		if (event.key === 'Enter' && first) {
			first.click();
		}
	});

	// Mark the section which is read
	if ('IntersectionObserver' in window) {
		const links = new Map(Array.from(contents.querySelectorAll('ul ul a'), link => [link.hash.slice(1), link]));
		const observer = new IntersectionObserver(changes => {
			for (const change of changes) {
				if (change.isIntersecting) {
					links.forEach(link => link.removeAttribute('aria-current'));
					links.get(change.target.id).setAttribute('aria-current', 'true');
				}
			}
		}, { rootMargin: '-64px 0px -70% 0px' });
		links.forEach((link, id) => observer.observe(document.getElementById(id)));
	}

	// The file with several pages shows one of them
	const articles = Array.from(document.querySelectorAll('article'));
	if (articles.length) {
		const open = () => {
			const target = document.getElementById(location.hash.slice(1));
			const article = (target && target.closest('article')) || (location.hash ? null : articles[0]);
			if (!article) {
				return;
			}
			articles.forEach(item => { item.hidden = item !== article; });
			const title = article.querySelector('h1');
			contents.querySelectorAll('.pages > ul > li > a').forEach(link => {
				link.toggleAttribute('aria-current', link.hash === `#${title.id}`);
				if (link.hasAttribute('aria-current')) {
					link.setAttribute('aria-current', 'page');
				}
			});
			if (!target || target === title) {
				window.scrollTo(0, 0);
			} else {
				target.scrollIntoView();
			}
		};
		window.addEventListener('hashchange', open);
		open();
	}

	/* Light and dark colours */
	const themeButton = document.querySelector('.theme-button');
	const showTheme = () => themeButton.setAttribute('aria-pressed', root.dataset.theme === 'dark');
	themeButton.addEventListener('click', () => {
		root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
		try {
			localStorage.setItem('theme', root.dataset.theme);
		} catch { /* the choice is kept for this page only */ }
		showTheme();
	});
	showTheme();

	/* Copy buttons of code without a picture */
	const copyText = async text => {
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			const field = Object.assign(document.createElement('textarea'), { value: text });
			body.append(field);
			field.select();
			document.execCommand('copy');
			field.remove();
		}
	};
	for (const box of document.querySelectorAll('.code, .install')) {
		const button = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Copy' });
		button.addEventListener('click', async () => {
			await copyText(box.querySelector('code').textContent);
			button.textContent = 'Copied';
			setTimeout(() => { button.textContent = 'Copy'; }, 1500);
		});
		box.append(button);
	}

	/* A page over the whole screen */
	let viewer = null;
	const openViewer = (sheets, number, fromRight, title) => {
		if (!viewer) {
			viewer = document.createElement('dialog');
			viewer.className = 'viewer';
			viewer.setAttribute('aria-label', 'Pages of the PDF');
			viewer.innerHTML = '<header><span class="where"></span><button type="button" data-zoom="0.8" aria-label="Smaller">\u2212</button>' +
				'<button type="button" data-zoom="1.25" aria-label="Larger">+</button><button type="button" class="main" data-close>Close</button></header><div class="all" tabindex="0"></div>';
			body.append(viewer);
			const all = viewer.querySelector('.all');
			viewer.addEventListener('click', event => {
				const button = event.target.closest('button');
				if (!button) {
					return;
				}
				if ('close' in button.dataset) {
					viewer.close();
					return;
				}
				const centre = [(all.scrollLeft + all.clientWidth / 2) / all.scrollWidth, (all.scrollTop + all.clientHeight / 2) / all.scrollHeight];
				viewer.width = Math.min(2400, Math.max(280, viewer.width * button.dataset.zoom));
				viewer.style.setProperty('--zoom', `${viewer.width}px`);
				all.scrollTo(centre[0] * all.scrollWidth - all.clientWidth / 2, centre[1] * all.scrollHeight - all.clientHeight / 2);
			});
			viewer.addEventListener('close', () => {
				all.textContent = '';
				body.style.overflow = '';
			});
		}
		const all = viewer.querySelector('.all');
		all.replaceChildren(...Array.from(sheets, sheet => sheet.cloneNode(true)));
		viewer.querySelector('.where').textContent = title;
		viewer.width = phone.matches ? 660 : 900;
		viewer.style.setProperty('--zoom', `${viewer.width}px`);
		body.style.overflow = 'hidden';
		viewer.showModal();
		all.focus();
		all.scrollTo(fromRight ? all.scrollWidth : 0, all.children[number].offsetTop - all.offsetTop);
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
		const focus = figure.dataset.focus;
		const caption = figure.querySelector('figcaption');
		const tabs = figure.querySelectorAll('.tabs button');
		const pager = figure.querySelector('.pager');

		const currentPage = () => Math.min(sheets.children.length - 1, Math.round(sheets.scrollLeft / (sheets.clientWidth || 1)));
		const showPager = () => {
			const count = sheets.children.length;
			const number = currentPage();
			pager.hidden = count < 2;
			pager.querySelector('.pages').textContent = `Page ${number + 1} of ${count}`;
			pager.querySelector('[data-action=previous]').disabled = number <= 0;
			pager.querySelector('[data-action=next]').disabled = number >= count - 1;
		};
		const showPage = (number, behavior) => {
			const sheet = sheets.children[Math.max(0, Math.min(number, sheets.children.length - 1))];
			sheets.scrollTo({ left: sheet.offsetLeft - sheets.children[0].offsetLeft, behavior });
		};
		const showSheets = html => {
			const number = currentPage();
			sheets.innerHTML = html;
			if (html) {
				showPage(number, 'instant');
				showPager();
			}
		};
		sheets.addEventListener('scroll', showPager, { passive: true });

		const editor = document.createElement('textarea');
		editor.value = original;
		editor.spellcheck = false;
		editor.autocapitalize = 'off';
		editor.autocomplete = 'off';
		editor.setAttribute('autocorrect', 'off');
		editor.setAttribute('aria-label', caption ? `Code. ${caption.textContent}` : 'Code');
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
					showSheets(pages.map((page, i) => page.svg.replace('<svg ', `<svg role="img" aria-label="Preview of the PDF, page ${i + 1} of ${pages.length}" `)).join(''));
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
			pre.innerHTML = window.highlightCode(editor.value, focus) + '\n';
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
				pre.innerHTML = window.highlightCode(original, focus);
				showSheets(originalSheets);
				reset.hidden = true;
				say('');
			},
			async copy() {
				await copyText(editor.value);
				say('Copied');
				setTimeout(() => state.textContent === 'Copied' && say(''), 1500);
			},
			previous() {
				showPage(currentPage() - 1);
			},
			next() {
				showPage(currentPage() + 1);
			},
			enlarge() {
				openViewer(sheets.children, currentPage(), /[\u0600-\u06ff]/.test(editor.value), caption && caption.textContent.length < 40 ? caption.textContent : '');
			},
			async download() {
				try {
					say('Creating the PDF');
					const output = await createDocument(editor.value);
					await output.download(`${figure.dataset.name || figure.id}.pdf`);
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
			} else if (event.target.closest('.sheets > *')) {
				actions.enlarge();
			}
		});
		tabs.forEach(tab => tab.addEventListener('click', () => {
			figure.dataset.view = tab.dataset.view;
			tabs.forEach(item => item.setAttribute('aria-pressed', item === tab));
			showPager();
		}));
		showPager();
		if ('playground' in figure.dataset) {
			const select = document.getElementById('example');
			const names = Array.from(select.options, option => option.value);
			const show = async () => {
				const name = select.value;
				const isCurrent = () => name === select.value; // another example can be selected during the loading
				try {
					const source = embedded(`examples/${name}.js`);
					const response = source ? null : await fetch(`${base}examples/${name}.js`);
					if (response && !response.ok) {
						throw new Error('The example could not be loaded.');
					}
					const code = (source ? source.textContent : await response.text()).trimEnd();
					if (!isCurrent()) {
						return;
					}
					original = code;
					originalSheets = '';
					figure.dataset.name = name;
					actions.reset();
					await draw();
					if (isCurrent() && editor.value === original) {
						originalSheets = sheets.innerHTML;
					}
				} catch (error) {
					if (isCurrent()) {
						say(error.message, true);
					}
				}
			};
			const openAddress = () => {
				const name = location.hash.slice(1);
				if (names.includes(name) && name !== figure.dataset.name) {
					select.value = name;
					show();
				}
			};
			select.addEventListener('change', () => {
				if (!articles.length) {
					history.replaceState(null, '', `#${select.value}`);
				}
				show();
			});
			window.addEventListener('hashchange', openAddress);
			openAddress();
		}
		figure.classList.add('live');
	}
})();
