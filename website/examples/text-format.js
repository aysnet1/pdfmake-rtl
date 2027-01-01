const doc = {
  content: [
    {
      text: [
        "كلمة ",
        { text: "غامقة", bold: true },
        "، وكلمة ",
        { text: "ملوّنة", color: "#a0184a" },
        "، وكلمة ",
        { text: "مسطّرة", decoration: "underline" },
        "، وخلفية ",
        { text: "صفراء", background: "#ffe58a" },
        "."
      ]
    },
    {
      margin: [0, 10],
      text: ["H", { text: "2", sub: true }, "O   x", { text: "2", sup: true }]
    },
    {
      text: "decorationStyle",
      decoration: "underline",
      decorationStyle: "wavy",
      decorationColor: "#a0184a"
    }
  ],
  defaultStyle: { fontSize: 14 }
};
