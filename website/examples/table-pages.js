const names = ["كراس 96 صفحة", "كراس 48 صفحة", "قلم أزرق", "قلم أحمر", "ممحاة",
  "مبراة", "مسطرة 30 سم", "كوس 45°", "بركار", "علبة ألوان 12"];
const rows = Array.from({ length: 56 }, (_, i) => [
  `A-${100 + i}`,
  names[i % names.length],
  (i * 7) % 40 + 5,
  `${(i * 3) % 9 + 1},${(i * 250) % 1000 || "000"}`
]);

const doc = {
  footer: (page, pages) => ({ text: `صفحة ${page} من ${pages}`, alignment: "center" }),
  content: [
    { text: "جرد المكتبة المدرسية", fontSize: 26, bold: true },
    { text: "في 2026/12/31، المبالغ بالدينار", margin: [0, 2, 0, 16] },
    {
      rtl: true,
      table: {
        headerRows: 1,
        dontBreakRows: true,
        widths: [60, "*", "auto", 70],
        body: [
          ["الرمز", "المنتج", "الكمية", "السعر"]
            .map(text => ({ text, bold: true, fillColor: "#e3e8f5" })),
          ...rows
        ]
      },
      layout: "lightHorizontalLines"
    }
  ],
  defaultStyle: { fontSize: 14 }
};
