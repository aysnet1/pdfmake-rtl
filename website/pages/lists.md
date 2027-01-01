---
slug: lists
number: 5
group: Write
nav: Lists
title: Arabic numbered lists and bullets in a PDF
heading: Lists
description: Numbered lists, bullets and nested lists in Arabic PDF files, with أ ب ت ث and أ ب ج د markers. Live examples with pdfmake-rtl.
reference: Lists|document-definition-object/lists/
---
Markers are on the right of Arabic items and on the left of Latin ones.

::: example list-basic
caption: Bullets, numbers, and a Latin list in the same document.
alt: PDF page with an Arabic bullet list, an Arabic numbered list with markers on the right, and an English list with markers on the left.
:::

## Types of markers {#types}

::: example list-types
caption: `arabic-alpha` and `arabic-abjad` are new in version 3. Also: `upper-alpha`, `lower-roman`, `none`.
alt: Arabic lists in a PDF with decimal numbers, Arabic letters in alphabetical and abjad order, Roman numbers and Latin letters.
:::

## Options {#options}

::: example list-options
caption: `start`, `separator`, `reversed` and `markerColor` for a list, `listType` for one item.
alt: Arabic PDF lists that start at five, count backwards and have red bullets.
:::

## Nested lists {#nested}

::: example list-nested
caption: An item can be another list, or an array with a text and a table.
alt: Arabic numbered list in a PDF with a nested bullet list and a small timetable inside an item.
:::
