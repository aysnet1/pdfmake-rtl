pdfmake.use(latex());

const doc = {
  content: [
    { latex: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}", fontSize: 16 },
    {
      latex: "\\text{مساحة المثلث} = \\frac{\\text{القاعدة} \\times \\text{الارتفاع}}{2}",
      margin: [0, 14]
    },
    { text: ["مساحة الدائرة هي ", { latex: "\\pi r^2" }, "."] }
  ]
};
