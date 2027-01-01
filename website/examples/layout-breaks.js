const line = { canvas: [{ type: "line", x1: 0, y1: 0, x2: 515, y2: 0, lineColor: "#9aa3b5" }], margin: [0, 26, 0, 0] };
const question = (text, lines) => [
  { text, margin: [0, 18, 0, 0] },
  ...Array.from({ length: lines }, () => ({ ...line }))
];

const doc = {
  content: [
    { text: "اختبار القراءة", fontSize: 32, bold: true, alignment: "center", margin: [0, 180, 0, 20] },
    { text: "السنة الخامسة، الثلاثي الثاني", alignment: "center" },
    { text: "لا تفتح الورقة قبل إذن المعلم.", alignment: "center", margin: [0, 40] },

    { text: "الأسئلة", fontSize: 22, bold: true, pageBreak: "before" },
    question("1. من هي الشخصية الرئيسية في النص؟", 3),
    question("2. أين تدور الأحداث؟", 3),
    question("3. لماذا سافر الأب؟", 5),
    question("4. اكتب نهاية أخرى للقصة.", 6),

    {
      unbreakable: true,
      margin: [0, 30, 0, 0],
      stack: [
        { text: "إسناد الأعداد", fontSize: 18, bold: true },
        {
          margin: [0, 10, 0, 0],
          table: {
            widths: ["*", 80],
            heights: 28,
            body: [
              ["فهم النص", "/ 8"],
              ["سلامة اللغة", "/ 6"],
              ["الإنتاج", "/ 6"],
              [{ text: "المجموع", bold: true }, "/ 20"]
            ]
          }
        }
      ]
    }
  ],
  defaultStyle: { fontSize: 15 }
};
