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
caption: Formulas on their own line, with Arabic words, and inside a sentence.
focus: latex
alt: Arabic formula sheet on an A4 page with the area of a triangle in Arabic words, the theorem of Pythagoras, the quadratic formula and pi r squared in a sentence.
:::

Load it with `require("pdfmake-rtl/latex")`, or `build/extensions/latex.js` and `pdfMakeLatex()` in a browser. It is 700 KB compressed, so load it only for documents with formulas.

## In Markdown {#markdown}

`$...$` in a sentence, `$$...$$` on a line of its own.

::: example latex-markdown
caption: A lesson about fractions.
focus: markdown, latex
alt: Arabic maths lesson on an A4 page with fractions inside sentences, centred formulas and a table of exercises.
:::

## What you can write {#supported}

Everything in the packages `base`, `ams`, `boldsymbol`, `cancel`, `color` and `mhchem` of [MathJax](https://docs.mathjax.org/en/latest/input/tex/macros/index.html). A formula with a mistake is printed as its source in red.

::: example latex-more
caption: Matrices, systems, integrals, sums, chemistry and cancelled factors.
focus: latex
alt: Formula sheet on an A4 page with a matrix, a system of equations, an integral, a sum, a limit, a chemical equation and a cancelled fraction.
:::
