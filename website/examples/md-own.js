pdfmake.use({
  contentTypes: {
    note: text => ({
      table: { widths: ["*"], body: [[{ text, margin: 10, fillColor: "#e3e8f5" }]] },
      layout: "noBorders",
      margin: [0, 10]
    })
  }
});
const title = text => ({ text, fontSize: 19, bold: true, margin: [0, 22, 0, 6] });

const doc = {
  content: [
    { text: "فرض الرياضيات", fontSize: 30, bold: true },
    { note: "المدة 50 دقيقة. يُسمح باستعمال الآلة الحاسبة في التمرين الثالث فقط." },

    title("التمرين الأول"),
    { ol: ["أحسب 125 + 348.", "أحسب 900 - 275.", "أرتّب: 3,5 و 3,05 و 3,15."] },

    title("التمرين الثاني"),
    "حديقة مستطيلة طولها 24 مترا وعرضها 15 مترا. ما طول السياج الذي يحيط بها؟",
    { note: "محيط المستطيل = (الطول + العرض) × 2" },

    title("التمرين الثالث"),
    "اشترت المدرسة 28 كتابا بـ 12,500 دينار للكتاب الواحد. كم دفعت؟",
    { note: "اكتب العملية، ثم الجواب في جملة كاملة." }
  ],
  defaultStyle: { fontSize: 15 }
};
