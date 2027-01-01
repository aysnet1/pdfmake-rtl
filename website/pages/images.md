---
slug: images-svg-qr
number: 8
group: Write
nav: Images, SVG and QR codes
title: Images, SVG and QR codes in a PDF with JavaScript
heading: Images, SVG and QR codes
description: Put PNG and JPEG images, SVG, drawings and QR codes into PDF files with pdfmake-rtl, also inside Arabic sentences. Live examples.
reference: Images|document-definition-object/images/; SVGs|document-definition-object/svgs/; QR code|document-definition-object/qr/; Patterns|document-definition-object/patterns/
---
`image` takes a PNG or JPEG: a file path in Node.js, a URL, a data URL, or binary data.

::: example images-basic
caption: The same picture with `width`, `fit`, `width` with `height`, and `cover`.
focus: image, width, height, fit, cover
alt: Arabic tile catalogue on an A4 page with a large picture of a tile pattern and three small versions.
:::

## SVG {#svg}

An SVG can be a block, or a part of a sentence. With `unit: "em"` it grows with the font.

::: example images-svg
caption: A check mark as a block, and inside the text of a table.
focus: svg, unit, descent
alt: Arabic checklist on an A4 page with a large green check mark and small green and grey marks in the table.
:::

Arabic text inside an SVG is printed, but numbers in the middle of it can change their order. Put such text next to the SVG.

## QR codes {#qr}

::: example images-qr
caption: `fit` is the size. Also: `background`, `version`, `mask`.
focus: qr, fit, foreground, eccLevel
alt: Arabic poster of a book fair on an A4 page with a large blue QR code, and a small one next to the address.
:::

## Drawings {#canvas}

::: example images-canvas
caption: Rectangles, ellipses, lines, polygons and SVG paths with `canvas`.
focus: canvas
alt: Arabic sheet of shapes on an A4 page: a rectangle with a gradient, a circle, a triangle, a dashed line and a curve.
:::
