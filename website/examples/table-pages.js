const rows = Array.from({ length: 9 }, (_, i) => [`التلميذ ${i + 1}`, `${10 + i}`]);

const doc = {
  pageSize: { width: 320, height: 170 },
  content: [
    {
      table: {
        headerRows: 1,
        dontBreakRows: true,
        widths: ["*", "auto"],
        body: [[{ text: "الاسم", bold: true }, { text: "العدد", bold: true }], ...rows]
      }
    }
  ]
};
