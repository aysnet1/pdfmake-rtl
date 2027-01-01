---
slug: latex-formulas-pdf
number: 10
group: Convert
nav: LaTeX formulas
title: LaTeX formulas in a PDF with JavaScript
heading: LaTeX formulas
description: Print LaTeX formulas in a PDF from JavaScript as sharp vector graphics, with Arabic words inside the formula and formulas inside Arabic sentences. Live examples.
---
::: example latex-basic
caption: A formula, a formula with Arabic words, and formulas inside a sentence.
alt: PDF page with the quadratic formula, the area of a triangle written in Arabic words as a fraction, and an Arabic sentence with pi r squared.
:::

Load it with `require("pdfmake-rtl/latex")`, or `build/extensions/latex.js` and `pdfMakeLatex()` in a browser. It is 700 KB compressed, so load it only for documents with formulas.

## In Markdown {#markdown}

`$...$` in a sentence, `$$...$$` on a line of its own.

::: example latex-markdown
caption: A lesson about fractions.
alt: Arabic maths lesson in a PDF with fractions inside a sentence and a centred formula.
:::

## What you can write {#supported}

Everything in the packages `base`, `ams`, `boldsymbol`, `cancel`, `color` and `mhchem` of [MathJax](https://docs.mathjax.org/en/latest/input/tex/macros/index.html). A formula with a mistake is printed as its source in red.

::: example latex-more
caption: Matrices, integrals, sums, chemistry and cancelled factors.
alt: Table in a PDF with a matrix, an integral, a sum, a chemical equation and a cancelled fraction.
:::
