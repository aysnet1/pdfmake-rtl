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
focus: ul, ol, listType
alt: Arabic plan of a school trip on an A4 page with bullets and numbers on the right, and an English list with numbers on the left.
:::

## Types of markers {#types}

::: example list-types
caption: `arabic-alpha` and `arabic-abjad` are new in version 3. Also: `upper-alpha`, `lower-roman`, `none`.
focus: type
alt: The same Arabic list five times on an A4 page, with decimal numbers, Arabic letters in alphabetical and abjad order, Roman numbers and Latin letters.
:::

## Options {#options}

::: example list-options
caption: `start`, `separator`, `reversed` and `markerColor` for a list, `listType` for one item.
focus: start, separator, reversed, markerColor, listType
alt: Arabic exercises on an A4 page with a list that starts at five, a list which counts backwards and a list with red bullets.
:::

## Nested lists {#nested}

::: example list-nested
caption: An item can be another list, or an array with a text and a table.
focus: ol, ul, type
alt: Arabic school programme on an A4 page with lists inside a numbered list, and a small timetable inside an item.
:::
