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
caption: A lesson with bold, coloured, underlined and marked words.
focus: bold, color, decoration, decorationStyle, decorationColor, background, sub, sup
alt: Arabic science lesson about water on an A4 page with bold, red, underlined and yellow marked words, and the formula H2O.
:::

Also: `italics`, `fontSize`, `characterSpacing`, `opacity`, `noWrap`, `font`, `decoration: "overline"` or `"lineThrough"`.

## Named styles {#styles}

::: example text-styles
caption: Styles are defined once. `extends` starts from another style, and a list of styles is applied in order.
focus: style, styles, extends
alt: Arabic school report on an A4 page with a blue title, an introduction, headings, a red warning and a grey note.
:::

## Alignment and line height {#alignment}

`lineHeightMode: "css"` measures the line as browsers do, which keeps the lines of Cairo closer together.

::: example text-align
caption: Left, right, centre, and justified with a CSS line height.
focus: alignment, lineHeight, lineHeightMode
alt: Arabic letter of thanks on an A4 page with the date on the left, a centred title and justified paragraphs.
:::

## Stacks and margins {#stack}

`margin` is one number, `[horizontal, vertical]` or `[left, top, right, bottom]`. Left and right do not swap in Arabic text.

::: example text-stack
caption: A letter. Each `stack` gives its lines one margin or style, and a right margin of 260 moves the address.
focus: stack, margin
alt: Arabic letter of a school on an A4 page with the address of the school in blue, the recipients moved to the middle, and the text.
:::

## Links {#links}

::: example text-links
caption: A web address, a place in the document, and the number of its page.
focus: link, linkToDestination, pageReference, id
alt: Arabic guide on two A4 pages with blue links, the page number of the annex, and the annex with a programme.
:::
