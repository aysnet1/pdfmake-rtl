const check = `<svg viewBox="0 0 10 10">
  <circle cx="5" cy="5" r="5" fill="#1d7a46"/>
  <path d="M2.5 5.2 4.4 7 7.6 3.4" fill="none" stroke="#fff"/>
</svg>`;
const wait = `<svg viewBox="0 0 10 10">
  <circle cx="5" cy="5" r="4.5" fill="none" stroke="#9aa3b5"/>
</svg>`;
const icon = svg => ({ svg, width: 1, height: 1, descent: 0.2, unit: "em" });

const doc = {
  content: [
    { svg: check, width: 90, alignment: "center" },
    { text: "قائمة تحضير الحفل", fontSize: 30, bold: true, alignment: "center", margin: [0, 16] },
    { text: "بقيت 3 مهام من 6.", alignment: "center", margin: [0, 0, 0, 24] },
    {
      layout: "lightHorizontalLines",
      table: {
        widths: ["*", 130],
        heights: 32,
        body: [
          ["المهمة", "الحالة"],
          ["حجز القاعة ليوم 2027/06/12", { text: [icon(check), " تمّ"] }],
          ["كتابة الدعوات (120 دعوة)", { text: [icon(check), " تمّ"] }],
          ["تدريب فريق الإنشاد", { text: [icon(check), " تمّ"] }],
          ["اختيار الجوائز", { text: [icon(wait), " في الانتظار"] }],
          ["تجربة الصوت والإضاءة", { text: [icon(wait), " في الانتظار"] }],
          ["تزيين القاعة", { text: [icon(wait), " في الانتظار"] }]
        ]
      }
    }
  ],
  defaultStyle: { fontSize: 16 }
};
