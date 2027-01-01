---
slug: text-styles
number: 3
group: Write
nav: Text and styles
title: Style Arabic text in a PDF with JavaScript
heading: Text and styles
description: Format Arabic text in a PDF with pdfmake-rtl: bold, colours, underline, styles, alignment, line height and links. Every example is live.
reference: Styling|document-definition-object/styling/; Stack|document-definition-object/stack/; Margins|document-definition-object/margins/; Links|document-definition-object/links/
---
A text is a string, or a list of parts with their own format. The order of the words stays right when a part is bold or coloured.

::: example text-format
caption: Format a part of a sentence.
alt: Arabic sentence in a PDF with a bold word, a red word, an underlined word and a word on a yellow background.
:::

Also: `italics`, `fontSize`, `characterSpacing`, `opacity`, `noWrap`, `font`, `decoration: "overline"` or `"lineThrough"`.

## Named styles {#styles}

::: example text-styles
caption: Styles are defined once. `extends` starts from another style, and a list of styles is applied in order.
alt: PDF report with a large blue Arabic title, an introduction and a grey note.
:::

## Alignment and line height {#alignment}

`lineHeightMode: "css"` measures the line as browsers do, which keeps the lines of Cairo closer together.

::: example text-align
caption: Right, centre and justified with a CSS line height.
alt: The same Arabic paragraph aligned to the right, centred, and justified in a PDF.
:::

## Stacks and margins {#stack}

`margin` is one number, `[horizontal, vertical]` or `[left, top, right, bottom]`. Left and right do not swap in Arabic text.

::: example text-stack
caption: A `stack` gives several lines one margin or style. The last line has a right margin of 40.
alt: Name, street and phone number of a school in Arabic as one block in a PDF, and a date moved to the left.
:::

## Links {#links}

::: example text-links
caption: A web address, a place in the document, and the number of its page.
alt: PDF page with a blue underlined Arabic link, a link to the annex and the page number of the annex.
:::
