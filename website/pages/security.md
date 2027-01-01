---
slug: server-security
number: 16
group: Help
nav: Content from users
title: Create PDF files on a server from user content
heading: Content from users
description: Limit the files and URLs that a PDF document may read on a Node.js server with the access policies of pdfmake-rtl.
reference: Methods on a server|getting-started/server-side/methods/; Encryption|document-definition-object/security/
---
A document definition names the files and URLs to read. When users can write a part of it, allow only what you need:

```js
const path = require("path");
const assets = path.resolve("assets") + path.sep;
const fonts = path.dirname(require.resolve("pdfmake-rtl/fonts/Cairo")) + path.sep;

pdfmake.setLocalAccessPolicy(file => {
  const full = path.resolve(file);
  return full.startsWith(assets) || full.startsWith(fonts);
});
pdfmake.setUrlAccessPolicy(url => new URL(url).origin === "https://cdn.example.com");
```

- Call them before the first document.
- Only `true` allows access. An `async` function always refuses.
- The text of [Markdown, HTML and LaTeX](../markdown-html-to-pdf/#users) cannot read files or URLs.
- Limit the length of the text and the number of documents created at the same time.

To report a problem, see the [security policy](https://github.com/aysnet1/pdfmake-rtl/blob/master/SECURITY.md).
