const part = (title, text) => [
  { text: title, fontSize: 17, bold: true, margin: [0, 18, 0, 4] },
  { text, lineHeight: 1.2 }
];

const doc = {
  pageMargins: 60,
  watermark: {
    text: "نسخة للمراجعة",
    color: "#b3174f",
    opacity: 0.12,
    bold: true
  },
  background: (page, size) => ({
    canvas: [{
      type: "rect",
      x: 25, y: 25, w: size.width - 50, h: size.height - 50, r: 8,
      lineColor: "#9aa3b5"
    }]
  }),
  content: [
    { text: "عقد توريد رقم 2027-014", fontSize: 26, bold: true, alignment: "center" },
    { text: "بين مدرسة النور الابتدائية وشركة الواحة للتجهيز", alignment: "center", margin: [0, 4, 0, 12] },
    part("الفصل الأول: الموضوع", "تزوّد الشركة المدرسة بـ 12 طاولة وسبورتين و3 حواسيب، حسب القائمة المصاحبة."),
    part("الفصل الثاني: الأجل", "تُسلّم التجهيزات قبل 2027/02/15، بين الساعة 8:00 والساعة 12:00."),
    part("الفصل الثالث: الثمن", "الثمن الجملي 10 514 دينارا، يُدفع نصفه عند الإمضاء ونصفه بعد التسليم."),
    part("الفصل الرابع: الضمان", "تضمن الشركة التجهيزات لمدة 24 شهرا من تاريخ التسليم."),
    {
      margin: [0, 50, 0, 0],
      columns: [
        { text: "عن الشركة", alignment: "center", bold: true },
        { text: "عن المدرسة", alignment: "center", bold: true }
      ]
    }
  ],
  defaultStyle: { fontSize: 15 }
};
