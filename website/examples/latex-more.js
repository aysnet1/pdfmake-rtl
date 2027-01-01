pdfmake.use(latex());

const show = (name, latex) => [{ text: name, alignment: "left" }, { latex }];

const doc = {
  content: [
    {
      rtl: false,
      layout: "lightHorizontalLines",
      table: {
        widths: ["auto", "*"],
        body: [
          show("matrix", "\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}"),
          show("integral", "\\int_0^1 x^2 \\, dx = \\frac{1}{3}"),
          show("sum", "\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}"),
          show("chemistry", "\\ce{2H2 + O2 -> 2H2O}"),
          show("cancel", "\\frac{\\cancel{3} \\times 5}{\\cancel{3} \\times 7}")
        ]
      }
    }
  ]
};
