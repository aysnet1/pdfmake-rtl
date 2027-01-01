const marks = [
  ["القراءة", 16, 13.5, "قراءة مسترسلة وفهم جيّد"],
  ["الإنتاج الكتابي", 14.5, 12, "أفكار مرتّبة، تراجع الإملاء"],
  ["الرياضيات", 15.5, 11.75, "تحلّ المسائل بخطوات واضحة"],
  ["الإيقاظ العلمي", 17, 14, "ممتاز"],
  ["الفرنسية", 13, 11.25, "مشاركة أكبر في القسم"],
  ["التربية التشكيلية", 18, 15, "ممتاز"]
];
const show = mark => mark.toFixed(2).replace(".", ",");
const average = marks.reduce((sum, row) => sum + row[1], 0) / marks.length;

const doc = {
  content: [
    {
      columns: [
        { text: "السنة الدراسية 2026/2027\nالثلاثي الأول", alignment: "left" },
        { text: "مدرسة النور الابتدائية\nالقسم: خامسة أ", bold: true }
      ]
    },
    { text: "بطاقة النتائج", style: "title" },
    {
      text: ["التلميذة: ", { text: "سارة بن عمر", bold: true }, "، الرقم 14، الغيابات: 2"]
    },
    {
      margin: [0, 16],
      layout: "lightHorizontalLines",
      table: {
        headerRows: 1,
        widths: [115, "auto", "auto", "*"],
        body: [
          ["المادة", "العدد / 20", "معدل القسم", "الملاحظة"],
          ...marks.map(([subject, mark, group, note]) => [
            { text: subject, bold: true }, show(mark), show(group), note
          ])
        ]
      }
    },
    {
      text: ["المعدل: ", { text: show(average), fontSize: 24, color: "#b3174f" }, "  الرتبة: 3 من 28"]
    },
    { text: "ملاحظات المعلم", style: "heading" },
    {
      ul: [
        "تحسّن واضح في الحساب: من 12,5 إلى 15,5.",
        "تقرأ 10 دقائق كل يوم بصوت مسموع.",
        "تعيد تمارين الضرب في الصفحات 34-36."
      ]
    },
    {
      margin: [0, 60, 0, 0],
      columns: [
        { text: "إمضاء الولي", alignment: "center" },
        { text: "إمضاء المعلم", alignment: "center" },
        { text: "تونس، في 2026/12/18", alignment: "center" }
      ]
    }
  ],
  styles: {
    title: { fontSize: 30, bold: true, alignment: "center", margin: [0, 24, 0, 16] },
    heading: { fontSize: 17, bold: true, margin: [0, 18, 0, 6] }
  },
  defaultStyle: { fontSize: 14 }
};
