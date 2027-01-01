const arabic = { text: "العربية", fillColor: "#fbe3ea" };
const maths = { text: "الرياضيات", fillColor: "#e3e8f5" };
const french = { text: "الفرنسية", fillColor: "#dff1ee" };
const science = { text: "الإيقاظ العلمي", fillColor: "#f6ecd6" };
const sport = { text: "التربية البدنية", fillColor: "#eee6f7" };
const row = (...cells) => cells.map(cell => ({
  ...(cell.text ? cell : { text: cell }),
  alignment: "center",
  verticalAlignment: "middle"
}));

const doc = {
  content: [
    { text: "جدول أوقات القسم", fontSize: 28, bold: true, alignment: "center" },
    { text: "خامسة أ، القاعة 12، بداية من 2027/01/04", alignment: "center", margin: [0, 4, 0, 24] },
    {
      table: {
        headerRows: 1,
        widths: ["auto", "*", "*", "*", "*", "*"],
        heights: index => index ? 62 : 28,
        body: [
          row("", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"),
          row("8:00", arabic, maths, arabic, french, arabic),
          row("9:00", maths, arabic, maths, arabic, maths),
          row("10:15", french, science, french, maths, sport),
          row("11:15", science, sport, "مكتبة", science, french),
          row("14:00", "رسم", french, "", "موسيقى", "")
        ]
      },
      layout: { hLineColor: () => "#c9cfdb", vLineColor: () => "#c9cfdb" }
    },
    { text: "مواعيد قريبة", fontSize: 17, bold: true, margin: [0, 26, 0, 8] },
    {
      layout: "headerLineOnly",
      table: {
        headerRows: 1,
        widths: [110, "*", "25%"],
        body: [
          ["التاريخ", "الموعد", "المكان"],
          ["2027/01/12", "اجتماع الأولياء مع معلم القسم", "القاعة 12"],
          ["2027/01/20", "زيارة متحف العلوم", "الانطلاق 8:30"],
          ["2027/02/01", "بداية اختبارات الثلاثي الثاني", "كل القاعات"]
        ]
      }
    }
  ],
  defaultStyle: { fontSize: 12.5 }
};
