---
name: security-review
description: Security rules of pdfmake-rtl and how to check them. Use it when code reads a file or a URL, touches `URLResolver`, `virtual-fs`, `PDFDocument`, fonts, images, attachments, SVG or the dev playground, when a dependency is added or updated, for any CVE, GHSA or `npm audit` question, and before each release.
---

# Security review

A document definition often comes from users of a web application, while the PDF is created on the server. Treat everything in it as hostile: paths, URLs, SVG and sizes. The application is protected by two policies, `setUrlAccessPolicy()` and `setLocalAccessPolicy()`, see `SECURITY.md`.

## Rules for code

- **Read files only through `PDFDocument`** (`provideFont()`, `provideImage()`, `provideAttachment()`, `file()`). They look in the virtual file system, then call `validateLocalFile()`, which asks the local policy. A new `fs.readFileSync`, or a path given directly to `pdfkit`, avoids the policy.
- **Download only through `URLResolver`.** It asks the URL policy before every request, follows redirects itself, and sends the caller's headers only to the first origin.
- **Keep downloads in the file system of the document.** The shared one is visible to all documents. Mixing them gave one user the files of another (CVE-2026-119743 in pdfmake).
- **Do not write to the font, image or attachment definitions.** They are reused by the next document, and a replaced `{ url, headers }` loses its headers.
- **Fail closed.** Access is allowed only if the policy returns exactly `true`, so a promise denies.
- **Limit work that grows faster than the input.** Nested `<use>` in SVG, transparent PNG with a false size, and a very long word are the examples: a few hundred bytes were enough to block a server.
- **`dev-playground` executes the code it receives.** It must listen on `127.0.0.1` and check `Host` and `Origin`.

- **Extensions build nodes only from known values.** `src/extensions/html/convert.js` never copies an attribute to a property that pdfmake uses to read something. LaTeX packages that define macros or links stay out, because macros would remain for the next document.

Each rule has a test in `tests/unit/AccessPolicy.spec.js`. Add one for every new way to read something.

## Check dependencies

`npm audit` is not enough here. Advisories of the original project are filed under the name `pdfmake`, so they never appear for `pdfmake-rtl`, and copied code in `src/3rd-party` is invisible to it. Check all of these:

1. `npm audit` and `npm audit --omit=dev`. Parsers of the extensions (`marked`, `htmlparser2`, `@mathjax/src`) are `devDependencies`, but they are inside of `build/extensions`, so an advisory for them needs a new release
2. Advisories for `pdfmake`, `pdfkit`, `fontkit`, `@pdfmake/svg-to-pdfkit` and `xmldoc` on the web, since the date of the last check
3. The words "CVE", "policy" and "vulnerability" in the changelog of pdfmake after the version of the last sync, see the skill `upstream-sync`

For each finding, write down whether it reaches users of the library or only build tools, and prove it with a small script against a local server. A finding that is not public yet goes to the owner, not to an issue, a commit message or a pull request.

## Last check: 31 December 2026

| Advisory | State here |
| --- | --- |
| CVE-2026-26801, CVE-2026-119743, CVE-2026-114491 and CVE-2026-155673 in pdfmake | fixed in the code of this repository |
| CVE-2026-151173 in pdfkit up to 0.21.0, font names are not escaped | fixed here by `sanitizeFontName()` in `src/PDFDocument.js`, there is no fixed release of pdfkit |
| `crypto-js` and `jpeg-exif`, not maintained | no longer installed since `pdfkit` 0.21 |
