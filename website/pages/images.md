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
alt: Picture of a tile pattern in a PDF, large in the centre and then three small versions fitted, stretched and cropped.
:::

## SVG {#svg}

An SVG can be a block, or a part of a sentence. With `unit: "em"` it grows with the font.

::: example images-svg
caption: A green check mark as a block and inside an Arabic sentence.
alt: Green check mark drawn from SVG in a PDF, then the same mark between two Arabic words.
:::

Arabic text inside an SVG is printed, but numbers in the middle of it can change their order. Put such text next to the SVG.

## QR codes {#qr}

::: example images-qr
caption: `fit` is the size. Also: `foreground`, `background`, `eccLevel`, `version`.
alt: QR code in a PDF with an Arabic sentence next to it.
:::

## Drawings {#canvas}

::: example images-canvas
caption: Rectangles, ellipses, lines, polygons and SVG paths with `canvas`.
alt: PDF drawing with a gradient rectangle, a grey ellipse, a triangle and a dashed line.
:::
