const chapters = [
  ["الجمع والطرح", ["جمع الأعداد الصحيحة", "الطرح بالاحتفاظ", "تمارين"]],
  ["الضرب والقسمة", ["جدول الضرب", "القسمة على عدد من رقم واحد", "تمارين"]],
  ["الهندسة", ["المثلث", "المستطيل والمربع", "تمارين"]]
];

const doc = {
  content: [
    { text: "كتاب الرياضيات", fontSize: 34, bold: true },
    { text: "السنة الرابعة", fontSize: 20, margin: [0, 0, 0, 30] },
    { toc: { title: { text: "الفهرس", fontSize: 22, bold: true, margin: [0, 0, 0, 10] } } },

    ...chapters.map(([chapter, lessons], i) => [
      {
        text: `الباب ${i + 1}: ${chapter}`,
        tocItem: true,
        tocStyle: { bold: true },
        tocMargin: [0, 12, 0, 0],
        pageBreak: "before",
        fontSize: 26,
        bold: true
      },
      ...lessons.map(lesson => [
        { text: lesson, tocItem: true, fontSize: 19, bold: true, margin: [0, 24, 0, 6] },
        "ألاحظ المثال، ثم أجيب عن الأسئلة في كراسي.",
        { margin: [0, 8], ol: ["ماذا ألاحظ؟", "كيف أحسب الناتج؟", "أتثبّت من الحل."] }
      ])
    ])
  ],
  defaultStyle: { fontSize: 15 }
};
