---
slug: arabic-tables-pdf
number: 4
group: Write
nav: Tables
title: Arabic tables in PDF with JavaScript
heading: Arabic tables in a PDF
description: Create Arabic tables in a PDF from JavaScript: columns from right to left, merged cells, colours, repeated headers on every page. Live examples.
reference: Tables|document-definition-object/tables/
---
The first cell of each row is the column on the right when the table has Arabic text. `rtl: true` or `rtl: false` on the table decides it yourself.

## Invoice {#invoice}

::: example table-layout
caption: A `layout` is a set of functions for colours, lines and padding.
focus: layout, fillColor, hLineWidth, vLineWidth, paddingTop, paddingBottom, paddingLeft, paddingRight
alt: Arabic invoice on an A4 page with a blue header row, striped rows, a total row and a QR code.
:::

## Column widths {#widths}

`70` is a fixed width, `"auto"` is as wide as the text, `"*"` shares the rest of the line, `"25%"` is a part of it.

::: example table-widths
caption: A timetable with `widths` and `heights`.
focus: widths, heights
alt: Arabic timetable on an A4 page with a coloured cell for each lesson, five days from right to left, and a list of dates.
:::

## Merged cells {#spans}

A cell with `colSpan` or `rowSpan` is followed by empty cells in the array.

::: example table-spans
caption: Two header rows, where the subjects span three columns and the name spans two rows.
focus: rowSpan, colSpan, headerRows
alt: Arabic table of marks of a class on an A4 page with a two-row header and merged cells, and a second table with the results.
:::

## Ready layouts {#layouts}

::: example table-layouts-named
caption: The layouts which are included.
focus: layout
alt: The same Arabic table of distances four times on an A4 page, with the default layout, noBorders, headerLineOnly and lightHorizontalLines.
:::

## Position {#position}

::: example table-position
caption: `tableAlignment` moves the whole table, `verticalAlignment` the text of a cell.
focus: tableAlignment, verticalAlignment
alt: Eight Arabic name cards with dashed lines in the middle of an A4 page.
:::

## Tables over several pages {#pages}

::: example table-pages
caption: `headerRows` repeats the header on each page, `dontBreakRows` keeps a row on one page. Only the names are Arabic here, so `rtl` sets the direction.
focus: headerRows, dontBreakRows, rtl
alt: Arabic inventory over three A4 pages with the header of the table repeated on each page and page numbers.
:::
