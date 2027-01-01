const red = "#b3174f";

const doc = {
  content: [
    { text: "الماء", fontSize: 34, bold: true },
    { text: "درس الإيقاظ العلمي، السنة الخامسة", color: "#596070", margin: [0, 0, 0, 20] },
    {
      text: [
        "يغطّي الماء ",
        { text: "71% من سطح الأرض", bold: true },
        "، لكن ",
        { text: "الماء العذب", color: red, bold: true },
        " لا يتجاوز 3% منه. لذلك ",
        { text: "لا نبذّر الماء", decoration: "underline" },
        "، و",
        { text: "نغلق الحنفية جيّدا", background: "#ffe58a" },
        " بعد كل استعمال."
      ]
    },
    { text: "الرمز", style: "heading" },
    { text: ["H", { text: "2", sub: true }, "O"], fontSize: 30, alignment: "center" },
    "تتكوّن جزيئة الماء من ذرّتي هيدروجين وذرّة أكسجين.",
    { text: "القياس", style: "heading" },
    {
      text: ["1 m", { text: "3", sup: true }, " = 1000 L"],
      fontSize: 22,
      alignment: "center"
    },
    "يستهلك الشخص الواحد قرابة 100 لتر في اليوم.",
    { text: "أنتبه إلى الكتابة", style: "heading" },
    {
      text: [
        "نكتب ",
        { text: "ماءٌ", color: "#0a6760", bold: true },
        " ولا نكتب ",
        { text: "مائٌ", decoration: "underline", decorationStyle: "wavy", decorationColor: red },
        "."
      ]
    }
  ],
  styles: { heading: { fontSize: 20, bold: true, margin: [0, 24, 0, 6] } },
  defaultStyle: { fontSize: 16 }
};
