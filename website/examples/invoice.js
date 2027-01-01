const items = [
  ["طباعة 200 دعوة، ورق 300 غ", 200, 0.45],
  ["تصميم الشعار", 1, 180],
  ["ملصق A2 بالألوان", 15, 9.5],
  ["كتيّب 24 صفحة", 50, 4.2],
  ["توصيل إلى سوسة", 1, 25]
];
const money = value => value.toFixed(3).replace(".", ",");
const sum = items.reduce((total, [, count, price]) => total + count * price, 0);
const tax = sum * 0.19;
const row = (name, value, style) => [
  { text: name, colSpan: 3, ...style }, "", "", { text: money(value), ...style }
];

const doc = {
  content: [
    {
      columns: [
        { width: 110, qr: "INV-2027-031", fit: 80 },
        {
          stack: [
            { text: "مطبعة الساحل", fontSize: 28, bold: true, color: "#0a6760" },
            "شارع البيئة عدد 40، سوسة",
            "الهاتف 73 200 100"
          ]
        }
      ]
    },
    { text: "فاتورة رقم 2027-031", fontSize: 22, bold: true, margin: [0, 30, 0, 0] },
    { text: "إلى: جمعية أحباء الكتاب. التاريخ: 2027/01/15", margin: [0, 0, 0, 18] },
    {
      layout: "lightHorizontalLines",
      table: {
        headerRows: 1,
        widths: ["*", 60, 80, 90],
        heights: 28,
        body: [
          ["الخدمة", "الكمية", "السعر", "المجموع"],
          ...items.map(([name, count, price]) =>
            [name, count, money(price), money(count * price)]),
          row("المجموع دون الأداءات", sum),
          row("الأداء على القيمة المضافة 19%", tax),
          row("المبلغ بالدينار", sum + tax, { bold: true, fontSize: 17 })
        ]
      }
    },
    { text: "الدفع نقدا أو بتحويل بنكي قبل 2027/02/15.", margin: [0, 24, 0, 0] },
    { text: "شكرا لثقتكم", fontSize: 18, alignment: "center", margin: [0, 50, 0, 0] }
  ],
  defaultStyle: { fontSize: 14 }
};
