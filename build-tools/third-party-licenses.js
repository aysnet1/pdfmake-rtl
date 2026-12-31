/*
 * Writes licenses of the packages which are inside of the files in build/extensions
 */
const fs = require('fs');
const path = require('path');

const packages = ['marked', 'htmlparser2', 'entities', '@mathjax/src', '@mathjax/mathjax-tex-font', 'mhchemparser'];
const root = path.join(__dirname, '..');

const sections = packages.map(name => {
	// "entities" can be installed more times, the one used by htmlparser2 is the right one
	const folder = [path.join(root, 'node_modules/htmlparser2/node_modules', name), path.join(root, 'node_modules', name)].find(fs.existsSync);
	const { version, license } = JSON.parse(fs.readFileSync(path.join(folder, 'package.json'), 'utf8'));
	let file = fs.readdirSync(folder).find(file => /^licen[cs]e/i.test(file));
	let text = file && fs.readFileSync(path.join(folder, file), 'utf8').trim();
	if (!text && license === 'Apache-2.0') {
		text = 'Apache License 2.0, the text is the same as for @mathjax/src.';
	}
	if (!text) {
		throw new Error(`License of ${name} was not found`);
	}

	return `## ${name} ${version} (${license})\n\n\`\`\`text\n${text}\n\`\`\`\n`;
});

fs.writeFileSync(
	path.join(root, 'build/extensions/THIRD-PARTY-LICENSES.md'),
	`# Licenses of packages in the extensions\n\nThe files in this folder contain these packages.\n\n${sections.join('\n')}`
);
