const items = [
  ["دفتر 96 صفحة", 3, 4.5],
  ["قلم أزرق", 10, 0.8],
  ["آلة حاسبة FX-92", 1, 62]
];
const money = n => n.toFixed(3).replace(".", ",");
const total = items
  .reduce((sum, [, count, price]) => sum + count * price, 0);

const doc = {
  content: [
    {
      columns: [
        { width: "auto", text: "2027/01/15" },
        { text: "فاتورة رقم 2027-014", fontSize: 16, bold: true }
      ]
    },
    { text: "إلى: مدرسة النور، تونس", margin: [0, 4, 0, 12] },
    {
      layout: "lightHorizontalLines",
      table: {
        headerRows: 1,
        widths: ["*", "auto", "auto", "auto"],
        body: [
          ["المنتج", "الكمية", "السعر", "المجموع"],
          ...items.map(([name, count, price]) => [
            name, count, money(price), money(count * price)
          ]),
          [
            { text: "المبلغ بالدينار", colSpan: 3, bold: true }, "", "",
            { text: money(total), bold: true }
          ]
        ]
      }
    },
    { qr: "INV-2027-014", fit: 60, margin: [0, 14, 0, 0] }
  ]
};
