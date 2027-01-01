const body = [
  ["المدينة", "المسافة", "مدة السفر"],
  ["بنزرت", "66 كم", "1:05"],
  ["سوسة", "143 كم", "1:45"],
  ["صفاقس", "270 كم", "3:00"]
];
const show = layout => [
  { text: layout, alignment: "left", bold: true, margin: [0, 22, 0, 6] },
  {
    layout,
    table: { headerRows: 1, widths: ["*", "*", "*"], body: body.map(row => [...row]) }
  }
];

const doc = {
  content: [
    { text: "المسافات من تونس العاصمة", fontSize: 26, bold: true },
    show("default"),
    show("noBorders"),
    show("headerLineOnly"),
    show("lightHorizontalLines")
  ],
  defaultStyle: { fontSize: 14 }
};
