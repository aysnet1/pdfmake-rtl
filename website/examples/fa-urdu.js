const items = [
  ["کاپی، 96 صفحات", 3, 150],
  ["نیلا قلم", 10, 40],
  ["پنسل", 12, 20],
  ["رنگوں کا ڈبہ", 1, 380],
  ["بستہ", 1, 2400]
];
const money = value => value.toLocaleString("en-US");
const total = items.reduce((sum, [, count, price]) => sum + count * price, 0);

const doc = {
  content: [
    { text: "رسید", fontSize: 34, bold: true },
    { text: "نور بک ڈپو، اردو بازار، لاہور", color: "#596070", margin: [0, 0, 0, 20] },
    "خریدار: عائشہ خان",
    "تاریخ: 2027/01/15، رسید نمبر 2027-014",
    {
      margin: [0, 20],
      layout: "lightHorizontalLines",
      table: {
        headerRows: 1,
        widths: ["*", 60, 80, 90],
        heights: 30,
        body: [
          ["چیز", "تعداد", "قیمت", "رقم"],
          ...items.map(([name, count, price]) => [name, count, money(price), money(count * price)]),
          [{ text: "کل رقم (روپے)", colSpan: 3, bold: true }, "", "", { text: money(total), bold: true }]
        ]
      }
    },
    { text: "یاد رکھیں", fontSize: 20, bold: true, margin: [0, 10, 0, 6] },
    {
      ul: [
        "سامان 7 دن کے اندر واپس کیا جا سکتا ہے۔",
        "واپسی کے لیے رسید ساتھ لائیں۔",
        "دکان صبح 10 بجے سے رات 8 بجے تک کھلی ہے۔"
      ]
    },
    { text: "خریداری کا شکریہ!", fontSize: 20, alignment: "center", margin: [0, 50, 0, 0] }
  ],
  defaultStyle: { fontSize: 16 }
};
