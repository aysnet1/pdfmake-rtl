# Security policy

## Reporting a vulnerability

Please do not open a public issue. Use **Report a vulnerability** in the [Security tab](https://github.com/aysnet1/pdfmake-rtl/security) of this repository.

Only the latest version published on npm receives security fixes.

## Using pdfmake-rtl on a server

A document definition decides which files and URLs are read while the PDF is created. If any part of it comes from users, define both policies before the first document:

```js
const path = require('path');
const pdfmake = require('pdfmake-rtl');

const allowedFolders = [
	path.resolve('assets'),
	path.dirname(require.resolve('pdfmake-rtl/fonts/Cairo')) // fonts of the package
];

pdfmake.setUrlAccessPolicy(url => new URL(url).origin === 'https://cdn.example.com');
pdfmake.setLocalAccessPolicy(file => allowedFolders.some(folder => path.resolve(file).startsWith(folder + path.sep)));
```

- Both callbacks must return exactly `true` to allow access. An `async` callback always denies.
- The URL policy is called before every request, and again for every redirect.
- The local policy covers fonts (add the folder of your own fonts to the list), images (also inside SVG), attachments and embedded files.
- `setUrlResourceCaching(true)` shares downloaded files between all documents, without the policy. Keep it off if you do not trust every document.
- Fonts are parsed by `fontkit`. Do not let users supply font files if you can avoid it.
- Transparent PNG images with more than 64 million pixels are refused. Still limit the size of a document definition and how many are processed at once, because a big document needs memory and time.
- Never expose `dev-playground` to a network, it runs the code it receives.

Text for the [Markdown, HTML and LaTeX extensions](docs/extensions.md#content-from-users) cannot read files or URLs, but `resolveImage` is your code: do not read any path it gets.
