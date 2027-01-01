const sums = [
  "3 + 5 = 8",
  "12 - 7 = 5",
  "-2,5 + 4 = 1,5",
  "(2 + 3) × 4 = 20",
  "15 / 3 = 5",
  "1/2 + 1/4 = 3/4",
  "3 < 5"
];
const bold = text => ({ text, bold: true, fillColor: "#e3e8f5" });

const doc = {
  rtl: true,
  mathDirection: "rtl",
  content: [
    { text: "العمليات من اليمين إلى اليسار", fontSize: 26, bold: true, margin: [0, 0, 0, 20] },
    {
      table: {
        widths: ["*", "*"],
        heights: 30,
        body: [
          [bold("من اليمين"), bold("من اليسار")],
          ...sums.map(sum => [sum, { text: sum, mathDirection: "ltr" }])
        ]
      }
    },
    { text: "تمرين", fontSize: 20, bold: true, margin: [0, 28, 0, 8] },
    {
      type: "arabic-alpha",
      ol: [
        "أكمل: 9 + ... = 14",
        "أحسب: 7 × 8 - 6",
        "أقارن: 4,5 > 4,05"
      ]
    },
    { text: "ناتج 3 + 5 = 8 يوم 2027/01/15 على الساعة 10:30.", margin: [0, 28, 0, 0] }
  ],
  defaultStyle: { fontSize: 16 }
};
