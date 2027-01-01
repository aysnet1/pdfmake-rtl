const pupils = [
  ["أحمد الطرابلسي", 14, 16, 15, 13, 12, 14],
  ["إيناس بن يوسف", 17, 18, 16, 15, 17, 16],
  ["سارة بن عمر", 15, 16, 17, 14, 16, 15],
  ["مالك الجلاصي", 11, 12, 13, 12, 10, 12],
  ["مريم القاسمي", 18, 17, 18, 16, 17, 19],
  ["ياسين الهمامي", 12, 14, 11, 13, 14, 12],
  ["يوسف المرزوقي", 13, 13, 15, 17, 15, 14]
];
const head = (text, span) => ({ text, bold: true, alignment: "center", fillColor: "#e3e8f5", ...span });
const average = marks =>
  (marks.reduce((sum, mark) => sum + mark, 0) / marks.length).toFixed(1).replace(".", ",");

const doc = {
  content: [
    { text: "أعداد القسم خامسة أ", fontSize: 26, bold: true },
    { text: "الثلاثي الأول، السنة الدراسية 2026/2027", margin: [0, 2, 0, 20] },
    {
      table: {
        headerRows: 2,
        widths: ["*", 45, 45, 45, 45, 45, 45, 48],
        body: [
          [
            head("التلميذ", { rowSpan: 2 }),
            head("العربية", { colSpan: 3 }), "", "",
            head("الرياضيات", { colSpan: 3 }), "", "",
            head("المعدل", { rowSpan: 2 })
          ],
          ["", ...["قراءة", "إملاء", "إنتاج", "حساب", "هندسة", "مسائل"].map(text => head(text)), ""],
          ...pupils.map(([name, ...marks]) => [
            name, ...marks.map(mark => ({ text: mark, alignment: "center" })),
            { text: average(marks), bold: true, alignment: "center" }
          ]),
          [
            { text: "معدل القسم", bold: true, colSpan: 7 }, "", "", "", "", "", "",
            { text: average(pupils.flatMap(row => row.slice(1))), bold: true, alignment: "center" }
          ]
        ]
      },
      layout: { paddingTop: () => 7, paddingBottom: () => 7 }
    },
    { text: "توزيع المعدلات", fontSize: 17, bold: true, margin: [0, 26, 0, 8] },
    {
      table: {
        widths: ["auto", "*", "auto"],
        body: [
          [{ text: "من 15 فما فوق", rowSpan: 2 }, "إيناس، مريم", "إجازة"],
          ["", "سارة", "تشجيع"],
          ["من 10 إلى 15", { text: "4 تلاميذ: حصة دعم يوم الأربعاء 14:00", colSpan: 2 }, ""]
        ]
      }
    }
  ],
  defaultStyle: { fontSize: 13 }
};
