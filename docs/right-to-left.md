# Right-to-left text

Arabic, Persian and Urdu work without any setting: text is aligned to the right, the first column of a table is on the right, and markers of lists are on the right.

Write everything in reading order. The first cell of a row is the one which is read first.

## Direction

The direction is detected from the content. Use these properties when you need another result:

| Property | Where | Effect |
| --- | --- | --- |
| `rtl: true` or `rtl: false` | the document, or any node, also a parent `stack` or `columns` | default alignment, order of table columns, side of list markers and the first column of `snakingColumns` |
| `rtl: true` or `rtl: false` | `table` | order of columns of this table |
| `alignment` | any node or style | always wins over the automatic alignment |
| `direction: 'rtl'` or `'ltr'` | text or a part of it | order of words in the text |

```js
{ rtl: false, table: { body: [["1", "الأول"], ["2", "الثاني"]] } } // columns from left to right
{ text: "سلام pdfmake", direction: "ltr" } // the sentence begins on the left
```

A paragraph is right-to-left if its first letter is Arabic or if most of its letters are Arabic. A table or a list is right-to-left if at least 30% of its cells or items have Arabic text.

See [`examples/arabic-mixed.js`](../examples/arabic-mixed.js) for tables with `colSpan` and `rowSpan`, numbers, brackets and maths.

## Maths from right to left

Maths with Latin digits is written from left to right, also inside of Arabic text. In countries where pupils write it from right to left, set `mathDirection` for the document, a style, a node or a part of the text:

```js
pdfmake.createPdf({
	mathDirection: "rtl",
	content: [
		"ناتج 3 + 5 = 8", //            8 = 5 + 3 ناتج
		"-2,5 + 4 = 1,5", //            1,5 = 4 + 2,5-
		{ text: "3 + 5 = 8", mathDirection: "ltr" },
	],
});
```

- Only the order of numbers and operators changes. Digits of a number stay as they are: `3,5`, `1 250,50`, `50%`, `3/4`, `2x²`.
- The sign of a negative number is on its right, and `<` and brackets are mirrored.
- Dates, times, phone numbers, page ranges (`10-15`) and scores (`3-2`) do not change. Write a division with spaces, `15 / 3`, because `3/4` is a fraction.
- A paragraph with nothing but maths begins on the right. Maths in a Latin sentence does not change.
- Without `mathDirection`, maths with Arabic digits (`٣ + ٥ = ٨`) and equations with Arabic letters (`س + 3 = 7`) are written from right to left. `mathDirection: "ltr"` changes the first of them.

See [`examples/math-direction.js`](../examples/math-direction.js).

## Lists with Arabic letters

Ordered lists have two more types than pdfmake, also in nested lists and as `listType` of one item:

| `type` | Markers |
| --- | --- |
| `arabic-alpha` | أ ب ت ث ج ح خ … |
| `arabic-abjad` | أ ب ج د هـ و ز … |

```js
{
	type: "arabic-alpha",
	ol: [
		"السؤال الأول",
		{ type: "arabic-abjad", separator: ["(", ")"], ol: ["الجزء الأول", "الجزء الثاني"] },
		"السؤال الثاني",
	],
}
```

After the last letter it continues with أأ, أب and so on. `start`, `reversed`, `counter` and `separator` work as for the other types.
