const sums = ["3 + 5 = 8", "-2,5 + 4 = 1,5", "(2 + 3) × 4 = 20", "3 < 5"];

const doc = {
  rtl: true,
  mathDirection: "rtl",
  content: [
    {
      table: {
        widths: ["*", "*"],
        body: [
          [{ text: "من اليمين", bold: true }, { text: "من اليسار", bold: true }],
          ...sums.map(sum => [sum, { text: sum, mathDirection: "ltr" }])
        ]
      }
    },
    { text: "ناتج 3 + 5 = 8 يوم 2027/01/15", margin: [0, 10, 0, 0] }
  ],
  defaultStyle: { fontSize: 13 }
};
