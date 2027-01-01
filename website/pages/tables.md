---
slug: arabic-tables-pdf
number: 4
nav: Tables
title: Arabic tables in PDF with JavaScript
heading: Arabic tables in a PDF
description: Create Arabic tables in a PDF from JavaScript: columns from right to left, merged cells, colours, repeated headers on every page. Live examples.
reference: Tables|document-definition-object/tables/
---
The first cell of each row is the column on the right when the table has Arabic text. `rtl: true` or `rtl: false` on the table decides it yourself.

::: example table-layout
caption: A layout is a set of functions for colours, lines and padding.
alt: Arabic expenses table in a PDF with a blue header row and striped rows.
:::

## Column widths {#widths}

::: example table-widths
caption: Fixed, as wide as the text, and the rest of the line. Percentages work too.
alt: Two PDF tables which compare fixed, automatic, star and percentage column widths.
:::

## Merged cells {#spans}

A cell with `colSpan` or `rowSpan` is followed by empty cells in the array.

::: example table-spans
caption: `rowSpan: 2` for the subject and the average, `colSpan: 2` for the marks.
alt: Arabic marks table in a PDF with a two-row header, where one header cell spans two columns and two cells span two rows.
:::

## Ready layouts {#layouts}

::: example table-layouts-named
caption: The three layouts which are included.
alt: The same Arabic table printed with the layouts noBorders, headerLineOnly and lightHorizontalLines.
:::

## Position {#position}

::: example table-position
caption: `tableAlignment` moves a whole table, `verticalAlignment` the text of a cell.
alt: A small Arabic table in the middle of a PDF page, and a table with text at the top, middle and bottom of its cells.
:::

## Tables over several pages {#pages}

::: example table-pages
caption: `headerRows` repeats the header on each page, `dontBreakRows` keeps a row on one page.
alt: Arabic table which continues over three PDF pages with the header repeated on each page.
:::
