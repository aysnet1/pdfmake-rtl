---
slug: arabic-rtl-text
number: 2
group: Write
nav: Right-to-left text
title: Arabic and right-to-left text in PDF with JavaScript
heading: Arabic and right-to-left text
description: Print Arabic, Persian and Urdu text in a PDF from JavaScript with joined letters and the right order of words, numbers, table columns and lists. Live examples.
---

Write Arabic, Persian and Urdu in reading order. Direction, joined letters, and the place of numbers and Latin words are found for you.

::: order
اكتب | 12 + 5 = 17 | في | Node.js | ثم | اطبع | الصفحة
caption: One sentence in the order you type it, and in the order it is printed. <b class="r">Rose</b> runs go from right to left, <b class="l">blue</b> runs from left to right. The code on this site has the same colours.
alt: The Arabic sentence with a sum and the word Node.js. Lines connect each part in the typed order to its place on the printed line, which is read from the right.
:::

## Paragraphs {#paragraphs}

A paragraph goes from right to left if its first letter is Arabic, or if most of its letters are. Its text is then aligned to the right.

::: example rtl-paragraphs
caption: A notice in Arabic, Persian, Urdu and English.
alt: Notice of a library on an A4 page: Arabic, Persian and Urdu paragraphs aligned to the right, and an English paragraph aligned to the left.
:::

## Numbers, brackets and Latin words {#numbers}

Phone numbers, prices with spaces, dates, percentages and names such as `Node.js` keep their own order. Brackets are mirrored. An English sentence with an Arabic word stays on the left.

::: example rtl-mixed
caption: A booking with phone numbers, prices, brackets and Latin words.
alt: Arabic booking confirmation on an A4 page with Node.js (version 24), a price, a percentage, dates and a phone number in the right order.
:::

## Tables {#tables}

The first cell of a row is printed on the right when at least 30% of the cells contain Arabic. `colSpan` and `rowSpan` follow the same order.

::: example rtl-table
caption: The array starts with the product, so the product is the column on the right.
alt: Arabic order of school supplies on an A4 page with the product column on the right, then quantity and price, and a total row that spans two columns.
:::

## Setting the direction {#direction}

`rtl: true` on the document turns every page from right to left, Latin text included. On a node it changes that node and everything inside it.

::: example rtl-document
caption: An English invoice from right to left, except the bank table.
focus: rtl
alt: English invoice on an A4 page aligned to the right with a mirrored table, and a bank table which keeps its left to right order.
:::

| Property | Set it on | What it changes |
| --- | --- | --- |
| `rtl` | document, any node | side of the text, order of table columns, side of list markers |
| `table.rtl` | `table` | order of the columns of this table |
| `direction` | text, part of a text | order of the words: `"rtl"` or `"ltr"` |
| `alignment` | any node, style | side of the text; always wins over the automatic one |
| `mathDirection` | document, style, any node, part of a text | order of sums: `"ltr"` (default) or `"rtl"` |

## Lists with Arabic letters {#lists}

Two types of ordered lists count with Arabic letters. They work in nested lists, and with `start`, `reversed` and `separator`.

| `type` | Markers |
| --- | --- |
| `arabic-alpha` | أ ب ت ث ج ح خ |
| `arabic-abjad` | أ ب ج د هـ و ز |

::: example rtl-lists
caption: An exam with questions أ ب ت, and أ ب ج د in brackets inside the first one.
focus: type, separator
alt: Arabic maths exam on an A4 page with questions marked by Arabic letters on the right and a nested list marked with letters in brackets.
:::

## Maths from right to left {#maths}

Sums with Latin digits are printed from left to right. Where pupils write them from right to left, use `mathDirection: "rtl"`. The sign of a negative number moves to its right, and `<` is mirrored.

::: example rtl-maths
caption: The same sums in both directions. The date in the last line does not change.
focus: mathDirection
alt: Arabic worksheet on an A4 page with a table that compares sums written from right to left with the same sums written from left to right.
:::

Decimals, fractions such as `3/4`, dates, times, phone numbers and ranges such as `10-15` always keep their order. Write a division with spaces, `15 / 3`.
