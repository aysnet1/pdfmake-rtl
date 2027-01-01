const doc = {
  pageSize: { width: 320, height: 150 },
  pageMargins: [20, 40],
  header: {
    text: "مدرسة النور، السنة الدراسية 2026/2027",
    margin: [20, 12],
    color: "#55606c"
  },
  footer: (page, pages) => ({
    text: `صفحة ${page} من ${pages}`,
    alignment: "center"
  }),
  content: [
    "نص الصفحة الأولى",
    { text: "نص الصفحة الثانية", pageBreak: "before" }
  ]
};
