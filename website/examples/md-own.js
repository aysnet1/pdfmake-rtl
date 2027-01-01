pdfmake.use({
  contentTypes: {
    note: text => ({
      table: { widths: ["*"], body: [[{ text, margin: 6, fillColor: "#f3f6f8" }]] },
      layout: "noBorders",
      margin: [0, 6]
    })
  }
});

const doc = {
  content: [
    "التمرين الأول",
    { note: "يُسمح باستعمال الآلة الحاسبة." }
  ]
};
