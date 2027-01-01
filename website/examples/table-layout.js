const items = [
  ["طاولة مدرسية بمقعدين", 12, 145],
  ["سبورة بيضاء 120 × 240", 2, 320],
  ["حاسوب محمول 15 بوصة", 3, 1890],
  ["جهاز عرض HDMI", 1, 1250],
  ["مكتبة خشبية 5 رفوف", 2, 410],
  ["كرسي للمعلم", 4, 98.5]
];
const money = value => value.toFixed(3)
  .replace(".", ",").replace(/\B(?=(\d{3})+,)/g, " ");
const total = items.reduce((sum, [, count, price]) => sum + count * price, 0);
const white = text => ({ text, color: "white", bold: true });

const doc = {
  content: [
    {
      columns: [
        { text: "فاتورة 2027-014\n2027/01/15", alignment: "left" },
        { text: "شركة الواحة للتجهيز", fontSize: 24, bold: true }
      ]
    },
    { text: "نهج الياسمين عدد 8، صفاقس. الهاتف 74 200 300", color: "#596070" },
    { text: "إلى: مدرسة النور الابتدائية، تونس", margin: [0, 24, 0, 16] },
    {
      table: {
        headerRows: 1,
        widths: ["*", "auto", 85, 90],
        body: [
          ["المنتج", "الكمية", "السعر", "المجموع"].map(white),
          ...items.map(([name, count, price]) =>
            [name, count, money(price), money(count * price)]),
          [{ text: "المجموع بالدينار", colSpan: 3, bold: true }, "", "",
            { text: money(total), bold: true }]
        ]
      },
      layout: {
        fillColor: (row, node) => row === 0 ? "#2a55c9" :
          row === node.table.body.length - 1 ? "#e3e8f5" :
          row % 2 ? null : "#f3f5f9",
        hLineWidth: () => 0,
        vLineWidth: () => 0,
        paddingTop: () => 8,
        paddingBottom: () => 8,
        paddingLeft: () => 10,
        paddingRight: () => 10
      }
    },
    { text: "الدفع خلال 30 يوما من تاريخ الفاتورة.", margin: [0, 24, 0, 4] },
    { text: "التحويل: TN59 0000 0000 0000 0000 0000" },
    { qr: "2027-014", fit: 110, alignment: "left", margin: [0, 40, 0, 0] }
  ],
  defaultStyle: { fontSize: 14 }
};
