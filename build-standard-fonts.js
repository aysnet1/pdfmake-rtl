const fs = require('fs');
const path = require('path');

/*
 * Creates build/standard-fonts/*.js: replaces require() in the sources with metrics of the font from pdfkit.
 */
const sourceDirectory = path.join(__dirname, 'src/browser-extensions/standard-fonts');
const targetDirectory = path.join(__dirname, 'build/standard-fonts');

fs.mkdirSync(targetDirectory, { recursive: true });

fs.readdirSync(sourceDirectory).forEach(file => {
	const source = fs.readFileSync(path.join(sourceDirectory, file), 'utf8');
	const content = source.replace(/require\('([^']+)'\)/g, (match, name) => JSON.stringify(require(name)));
	fs.writeFileSync(path.join(targetDirectory, file), content);
});
