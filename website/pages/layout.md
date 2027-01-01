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
caption: The first column in the code is the one on the left.
focus: columns, columnGap, width
alt: Arabic page of a sports club on A4 with three columns for the sports, and the prices next to a list.
:::

## Newspaper columns {#snaking}

`snakingColumns` continues the text in the next column. With Arabic text or `rtl: true` the first column is the one on the right.

::: example layout-snaking
caption: An article fills the right column, then the left one.
focus: snakingColumns, columnGap
alt: Arabic newspaper article on an A4 page in two columns which start on the right.
:::

## Page breaks {#breaks}

`pageBreak` is `"before"`, `"after"`, `"beforeOdd"`, `"beforeEven"`, `"afterOdd"` or `"afterEven"`.

::: example layout-breaks
caption: The questions start on a new page, and the table of points is not split.
focus: pageBreak, unbreakable
alt: Arabic exam on three A4 pages: a cover, questions with lines to write on, and a table of points on the last page.
:::

## Different pages in one document {#sections}

::: example layout-sections
caption: An upright page, then a wide one. Each `section` can have its own size, margins, header and footer.
focus: section, pageOrientation, pageMargins
alt: Arabic document with an upright A4 page with rules and a wide A4 page with an empty week plan.
:::

## Fixed position {#position}

::: example layout-position
caption: `absolutePosition` counts from the corner of the page, `relativePosition` from the usual place.
focus: absolutePosition, relativePosition
alt: Arabic receipt on an A4 page with its number, a signature and an address in fixed places, and a green stamp.
:::
