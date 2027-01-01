const doc = {
  content: [
    { text: "تقرير الثلاثي الأول", style: "title" },
    { text: "تحسّنت نتائج القسم في المواد الثلاث.", style: "intro" },
    { text: "انظر الجدول في الصفحة الموالية.", style: ["intro", "note"] }
  ],
  styles: {
    title: { fontSize: 20, bold: true, color: "#1d4a8c" },
    intro: { fontSize: 13, margin: [0, 6, 0, 0] },
    note: { color: "#55606c" },
    warning: { extends: "intro", bold: true }
  },
  defaultStyle: { fontSize: 11 }
};
