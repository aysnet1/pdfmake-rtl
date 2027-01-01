const names = ["سارة بن عمر", "أحمد الطرابلسي", "مريم القاسمي", "ياسين الهمامي",
  "إيناس بن يوسف", "مالك الجلاصي", "يوسف المرزوقي", "ليلى الشابي"];
const card = name => ({
  verticalAlignment: "middle",
  alignment: "center",
  stack: [
    { text: name, fontSize: 20, bold: true },
    { text: "خامسة أ، مدرسة النور", color: "#596070" }
  ]
});

const doc = {
  content: [
    { text: "بطاقات أسماء للقصّ", fontSize: 22, bold: true, alignment: "center", margin: [0, 0, 0, 16] },
    {
      tableAlignment: "center",
      table: {
        widths: [215, 215],
        heights: 155,
        body: [0, 2, 4, 6].map(i => [card(names[i]), card(names[i + 1])])
      },
      layout: {
        hLineStyle: () => ({ dash: { length: 4 } }),
        vLineStyle: () => ({ dash: { length: 4 } }),
        hLineColor: () => "#8a93a6",
        vLineColor: () => "#8a93a6"
      }
    }
  ],
  defaultStyle: { fontSize: 13 }
};
