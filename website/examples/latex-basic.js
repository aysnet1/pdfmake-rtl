pdfmake.use(latex());

const rule = (name, formula) => [
  { text: name, fontSize: 18, bold: true, margin: [0, 22, 0, 10] },
  { latex: formula, fontSize: 20, alignment: "center" }
];

const doc = {
  content: [
    { text: "قواعد المساحة والمعادلات", fontSize: 28, bold: true },
    rule("مساحة المثلث",
      "\\text{المساحة} = \\frac{\\text{القاعدة} \\times \\text{الارتفاع}}{2}"),
    rule("مساحة شبه المنحرف", "S = \\frac{(a + b) \\times h}{2}"),
    rule("نظرية فيثاغورس", "a^2 + b^2 = c^2 \\quad \\Rightarrow \\quad c = \\sqrt{a^2 + b^2}"),
    rule("حلّ معادلة من الدرجة الثانية", "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}"),
    { text: "داخل الجملة", fontSize: 18, bold: true, margin: [0, 26, 0, 6] },
    {
      text: [
        "مساحة الدائرة هي ", { latex: "\\pi r^2" },
        " ومحيطها ", { latex: "2\\pi r" },
        "، حيث ", { latex: "r" }, " هو الشعاع."
      ]
    },
    { text: ["إذا كان ", { latex: "r = 3" }, " فالمساحة ", { latex: "9\\pi \\approx 28{,}27" }, "."] }
  ],
  defaultStyle: { fontSize: 16 }
};
