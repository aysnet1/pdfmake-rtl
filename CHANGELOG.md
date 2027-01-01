# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.0.0] - 2027-01-01

Version 3 changes how existing documents look: text, tables and alignment that were wrong in version 2 are now right. If a document definition works around these bugs, for example with reversed digits, remove the workaround.

Node.js 22.13 or newer is required.

The code is based on pdfmake 0.3.16 (before 0.3.4). Everything in the [changelog of pdfmake](https://github.com/bpampuch/pdfmake/blob/0.3.16/CHANGELOG.md) from 0.3.5 to 0.3.16 is included, the list below has the most important parts.

### Added

- `mathDirection: 'rtl'` for the document, a style or a text writes maths from right to left: `8 = 5 + 3`. Numbers, dates and phone numbers are not changed
- From pdfmake: `tableAlignment`, `snakingColumns`, outlines (bookmarks), `lineHeightMode`, the option `unbreakableOverflow`, binary data as fonts and images, `registerUrlProtocol()`, `setUrlResourceConcurrency()` and `clearUrlResourceCache()`
- `snakingColumns` start on the right for Arabic text or with `rtl: true`
- `addFont(name, source, options)` defines a font from a URL, a file, binary data, or an object with styles. Missing styles use the closest one
- `setArabicFont(name)` and the option `arabic: true` of `addFont()` choose the font for Arabic, Persian and Urdu text, instead of Cairo
- Optional extensions for Markdown, HTML and LaTeX, see [docs/extensions.md](docs/extensions.md). They need no other packages and are not part of `build/pdfmake.js`
- `use()` adds extensions with new types of content
- SVG can be a part of a text: `{ text: ['a', { svg: '...' }, 'b'] }`
- Ordered lists with Arabic letters: `type: 'arabic-alpha'` (أ ب ت ث) and `type: 'arabic-abjad'` (أ ب ج د)

### Changed

- Minimal supported version of Node.js is 22.13, because the current versions of `pdfkit` and `xmldoc` cannot be loaded by older ones
- Updated `pdfkit` to 0.21, `linebreak` to 2.2 and `xmldoc` to 3.0. The unmaintained packages `crypto-js` and `jpeg-exif` are no longer installed
- The included copy of `svg-to-pdfkit` is replaced with the package `@pdfmake/svg-to-pdfkit`. An invalid or missing image in SVG is an error now
- Roboto 3.016
- The same image is stored only once in the PDF
- Updated Babel to 8, ESLint to 10, webpack to 5.114 and the other development tools
- `build/pdfmake.min.js` is about 18% smaller
- Standard fonts (`build/standard-fonts`) include only the metrics of the font. Load these files together with `pdfmake.js` of the same version
- Order of text follows the Unicode Bidirectional Algorithm ([bidi-js](https://github.com/lojjic/bidi-js), included in the source). Direction belongs to the whole paragraph, not to every line: a Latin sentence with an Arabic word stays left-to-right
- Phone numbers, amounts with spaces, signed numbers, percent and maths with Latin digits are written from left to right inside of Arabic text. Use `mathDirection: 'rtl'`, or `direction: 'rtl'` on a part of the text, for the opposite
- `alignment: 'left'` is respected for Arabic text
- `rtl: false` keeps the order of table columns and the left alignment, also when it is set on a parent `stack` or `columns`
- `rtl` of the document applies to the whole document, header and footer included. Before, `rtl: true` changed only the default font. Remove it if Latin paragraphs and tables of your document have to stay on the left
- Formatted cells (`text: [...]`) count in the automatic detection of table direction
- Cairo is used automatically only when it is registered. Documents without `defaultStyle` do not fail when only Roboto is registered
- Removed the root file `index.js`, which could not be loaded, and unused functions of `rtlUtils`

### Security

- Added `setUrlAccessPolicy()` to restrict which URLs may be downloaded, redirects included (same problem as CVE-2026-26801 in pdfmake)
- Added `setLocalAccessPolicy()` to restrict which local files may be read by fonts, images, SVG images, attachments and embedded files (covers CVE-2026-114491 in pdfmake)
- Downloaded files are no longer shared between documents (same problem as CVE-2026-119743 in pdfmake). Use `setUrlResourceCaching(true)` to restore the previous behavior
- Headers of a URL resource are no longer sent to another origin after a redirect (same problem as CVE-2026-155673 in pdfmake). This is true for all headers, not only `Authorization` and `Cookie`
- Limited expansion of nested `<use>` references in SVG
- Names of fonts are cleaned before they are written to the PDF (CVE-2026-151173 in pdfkit)
- Transparent and interlaced PNG images are checked before they are unpacked, and refused if they have more than 64 million pixels
- Very long text without spaces no longer blocks the process
- Removed `express` from dependencies, it was installed for all users but used only by the dev playground
- The dev playground listens only on localhost and refuses requests of other pages
- Development tools without known vulnerabilities: replaced `string-replace-webpack-plugin`, tests run in Vitest instead of Mocha, added lock file

### Fixed

- Fixed reversed Arabic and Persian digits (`٢٠٢٦`) and digits next to Arabic letters (`بـ50`)
- Fixed missing space after a number and wrong brackets and punctuation in mixed text
- Fixed tables with reversed columns when the document definition is used again, in a header function which returns the same object, after `pageBreakBefore`, and inside of `stack` or `columns` with `rtl: true`
- Fixed empty table when the same object is used more times in one document, and lists, stacks and columns with the same array of items
- Fixed documents that start with a `section`
- Fixed Arabic text drawn as empty boxes in header, footer and nested `text` arrays
- Fixed position of markers of right-to-left lists, and brackets of `separator`
- Fixed Emoji sequences and Hindi treated as right-to-left text
- Fixed wrapped lines that were one space outside of the right margin
- Fixed order of words in Arabic watermarks and columns of a right-to-left table of contents
- Fixed about 70 problems of tables, page breaks, lists, images and links, see the changelog of pdfmake
- Fixed `verticalAlignment` of table cells which move to the next page, which pdfmake leaves at the top
- Fixed problems which pdfmake has not released yet: borders and page breaks of cells with `rowSpan` and `colSpan`, margins after a nested table, height of moved rows, pages with automatic height, order of the table of contents and links with more words
- Fixed long words with many styles, which were slow, and left the page if their parts had only one letter
- Fixed times (`10:30 - 12:00`) and equations with an Arabic letter (`س + 3 = 7`) which were partly reversed
- Fixed links with Arabic letters, which PDF readers could not open
- Fixed attachments loaded from the virtual file system or from a URL
- Fixed TrueType Collection fonts loaded from the virtual file system failing in the second document
- Fixed `{ url, headers }` definitions losing their headers after the first document
- Fixed the browser build, which was broken with current versions of `core-js`

---

## [2.1.2] - 2026-02-10

### Added

- RTL table grid right-alignment: tables with `rtl: true` or auto-detected RTL now draw borders and grid lines starting from the right side of the page
- Internal `_rtl` flag on table nodes for the drawing phase (`TableProcessor` / `LayoutBuilder`)
- New RTL table example in `examples/tables-rtl.js` demonstrating right-aligned grid

### Changed

- Package renamed from `pdfmake-rtl` to `@digicole/pdfmake-rtl` (scoped npm package)

### Fixed

- Fixed RTL tables with `widths: ['auto', …]` rendering their grid/borders flush-left instead of flush-right
- `TableProcessor.beginTable()` now shifts `rowSpanData` positions right by the unused space for RTL tables
- `LayoutBuilder.processRow()` now shifts `context.x` right so cell content aligns with the right-aligned grid

---

## [2.1.1] - 2026-02-10

### Added

- Browser example `examples/simple-rtl-table.html` for quick RTL testing in the browser
- README quick-start sections for Node.js and browser usage

### Fixed

- Complete rewrite of `adjustRTLInlines()` with proper bidi-like run-based reordering (7-step algorithm) for correct punctuation placement in mixed RTL/LTR text
- Stack-based balanced bracket pair detection with UBA Rule L4 mirroring for parentheses in RTL context
- Brackets adjacent to numbers or LTR text are now preserved correctly (e.g. `1)` stays as `1)`)

---

## [2.1.0] - 2026-02-08

### Added

- Major version upgrade with significant architectural improvements
- Full rewrite of RTL processing pipeline for better performance and reliability
- Support for RTL list tables with proper right-to-left rendering
- RTL-aware ordered and unordered list handling within table cells

### Improved

- Overall RTL text rendering quality and consistency
- Performance optimizations for large documents with mixed LTR/RTL content

### Fixed

- Fixed mixed character rendering issues with combined LTR/RTL scripts
- Fixed mixed language text handling for Arabic, Persian, Urdu alongside Latin characters
- Corrected bidirectional text reordering in mixed-language paragraphs

### Breaking Changes

- Major version bump; review migration guide for upgrading from v1.x

## [1.3.6] - 2025-08-08

### Added

- Enhanced RTL table handling with improved column reversal for Arabic, Persian, and Urdu text
- New `reverseTableRowPreserveSpans` function to handle complex table structures with colSpan and rowSpan
- Automatic RTL detection and processing for tables containing RTL content
- Support for preserving table header structure in RTL layouts
- Comprehensive test examples for RTL table scenarios

### Improved

- Auto-RTL detection logic now respects explicit `supportRTL: false` setting
- Better handling of nested table headers with mixed span attributes
- Enhanced RTL text processing with proper bidirectional text support
- Improved column reversal algorithm that preserves span relationships

### Fixed

- Fixed RTL table header positioning issues with colSpan and rowSpan elements
- Resolved auto-RTL detection overriding explicit RTL settings
- Fixed column ordering in complex nested header structures
- Corrected span placeholder handling in RTL table reversal

### Technical Details

- Added `processAutoRTLTable` function for intelligent RTL detection
- Enhanced `rtlUtils.js` with span-aware reversal algorithms
- Improved error handling for empty object placeholders in span structures
- Added comprehensive unit tests for RTL table functionality

### Examples Added

- `examples/rtl-nested-header.js` - Demonstrates complex RTL table with nested headers
- `examples/test-simple-rtl-table.js` - Basic RTL table functionality test
- `examples/test-no-spans-rtl-table.js` - RTL table without span elements

### Breaking Changes

- None. All changes are backward compatible.

### Notes

- RTL detection threshold set to 30% RTL content for automatic table reversal
- Headers with span structures are preserved to maintain layout integrity
- Cell-level RTL text rendering (`bidi: true`) applied automatically for RTL content

---

## Previous Versions

This is the first tracked version of the changelog. For earlier changes, please refer to the git commit history.
