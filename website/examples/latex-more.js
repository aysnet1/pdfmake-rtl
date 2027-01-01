pdfmake.use(latex());

const show = (name, latex) => [{ text: name, color: "#596070" }, { latex, alignment: "center" }];

const doc = {
  content: [
    { text: "Formula sheet", fontSize: 30, bold: true, margin: [0, 0, 0, 20] },
    {
      layout: "lightHorizontalLines",
      table: {
        widths: [110, "*"],
        body: [
          show("matrix", "\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} 5 \\\\ 6 \\end{pmatrix}"),
          show("system", "\\begin{cases} x + y = 10 \\\\ x - y = 4 \\end{cases}"),
          show("integral", "\\int_0^1 x^2 \\, dx = \\frac{1}{3}"),
          show("sum", "\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}"),
          show("limit", "\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1"),
          show("root", "\\sqrt[3]{27} = 3"),
          show("chemistry", "\\ce{2H2 + O2 -> 2H2O}"),
          show("cancel", "\\frac{\\cancel{3} \\times 5}{\\cancel{3} \\times 7} = \\frac{5}{7}"),
          show("vector", "\\overrightarrow{AB} + \\overrightarrow{BC} = \\overrightarrow{AC}")
        ]
      }
    }
  ],
  defaultStyle: { fontSize: 17 }
};
