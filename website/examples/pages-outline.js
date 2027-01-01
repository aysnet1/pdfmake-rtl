const lessons = [
  ["الجمع", "نجمع الآحاد مع الآحاد، والعشرات مع العشرات.", "24 + 35 = 59"],
  ["الطرح", "نطرح العدد الأصغر من العدد الأكبر.", "59 - 35 = 24"],
  ["الضرب", "الضرب جمع متكرّر للعدد نفسه.", "6 × 4 = 24"]
];

const doc = {
  content: [
    {
      text: "الباب الأول: العمليات",
      id: "part1",
      outline: true,
      outlineExpanded: true,
      fontSize: 30,
      bold: true
    },
    ...lessons.map(([name, rule, example], i) => [
      {
        text: `الدرس ${i + 1}: ${name}`,
        outline: true,
        outlineParentId: "part1",
        outlineText: `${i + 1}. ${name}`,
        fontSize: 20,
        bold: true,
        color: "#2a55c9",
        margin: [0, 28, 0, 6]
      },
      rule,
      { text: example, fontSize: 24, alignment: "center", margin: [0, 12] },
      { ul: ["أكتب مثالا آخر في كراسي.", "أنجز التمرين في الصفحة الموالية."] }
    ])
  ],
  defaultStyle: { fontSize: 15 }
};
