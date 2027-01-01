const items = ["المقدمة", "التجربة", "النتائج", "الخاتمة"];
const types = ["decimal", "arabic-alpha", "arabic-abjad", "upper-roman", "lower-alpha"];

const doc = {
  content: [
    { text: "أنواع الترقيم", fontSize: 28, bold: true, margin: [0, 0, 0, 12] },
    ...types.map(type => ({
      columnGap: 30,
      margin: [0, 12],
      columns: [
        { width: 130, text: type, color: "#2a55c9", bold: true },
        { type, ol: [...items] }
      ]
    }))
  ],
  defaultStyle: { fontSize: 15 }
};
