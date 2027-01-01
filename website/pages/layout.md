---
slug: page-layout
number: 6
group: Write
nav: Page layout
title: PDF columns and page breaks in JavaScript
heading: Page layout
description: Columns, newspaper columns from right to left, page breaks, sections and fixed positions in PDF files with pdfmake-rtl. Live examples.
reference: Columns|document-definition-object/columns/; Snaking columns|document-definition-object/snaking-columns/; Page|document-definition-object/page/; Sections|document-definition-object/sections/
---
`columns` are placed from left to right in the order you write them, also with Arabic text. To start on the right, write the first column last, or use a table without borders.

::: example layout-columns
caption: Column widths, and the place of each column.
alt: PDF page with columns of fixed, star and automatic width, and two columns of Arabic text.
:::

## Newspaper columns {#snaking}

`snakingColumns` continues the text in the next column. With Arabic text or `rtl: true` the first column is the one on the right.

::: example layout-snaking
caption: The text fills the right column, then the left one.
alt: Arabic text in two newspaper columns of a PDF page which start on the right.
:::

## Page breaks {#breaks}

`pageBreak` is `"before"`, `"after"`, `"beforeOdd"`, `"beforeEven"`, `"afterOdd"` or `"afterEven"`.

::: example layout-breaks
caption: A page break, and a block that stays together on the next page.
alt: Three PDF pages in Arabic, the last one starts with a block which was not split.
:::

## Different pages in one document {#sections}

::: example layout-sections
caption: Each `section` can have its own size, orientation, margins, header and footer.
alt: Two PDF pages with different sizes in one document.
:::

## Fixed position {#position}

::: example layout-position
caption: `absolutePosition` counts from the corner of the page, `relativePosition` from the usual place.
alt: PDF page with an Arabic text in a fixed place and a text moved by fifteen points.
:::
