---
slug: headers-footers-contents
number: 7
group: Write
nav: Headers, footers and contents
title: Arabic headers, page numbers and contents in a PDF
heading: Headers, footers and contents
description: Add Arabic headers, page numbers, a table of contents, bookmarks and a watermark to a PDF with JavaScript. Live examples with pdfmake-rtl.
reference: Headers and footers|document-definition-object/headers-footers/; Table of contents|document-definition-object/toc/; Outlines|document-definition-object/outlines/; Watermark|document-definition-object/watermark/; Background|document-definition-object/background-layer/; Metadata|document-definition-object/document-medatadata/
---
The space for the header and the footer is the top and bottom margin of the page.

::: example pages-header
caption: The footer gets the page number and the number of pages.
focus: header, footer, pageMargins
alt: Arabic school rules on two A4 pages with the name of the school at the top and page 1 of 2, page 2 of 2 in Arabic at the bottom.
:::

## Table of contents {#toc}

::: example pages-toc
caption: Texts with `tocItem: true` are collected, with the page numbers on the left for Arabic titles.
focus: toc, tocItem, tocStyle, tocMargin
alt: Arabic maths book on four A4 pages: a table of contents with page numbers on the left, then three chapters.
:::

## Bookmarks {#outlines}

::: example pages-outline
caption: Download the PDF to see the bookmarks in the side panel of your reader.
focus: outline, outlineExpanded, outlineParentId, outlineText
alt: Arabic chapter on an A4 page with three lessons, which are also bookmarks.
:::

## Watermark and background {#watermark}

::: example pages-watermark
caption: A watermark over the page, and a frame behind it.
focus: watermark, background
alt: Arabic contract on an A4 page with a light red diagonal watermark and a frame around the page.
:::
