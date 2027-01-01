const days = ["الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const hours = ["8:00", "10:00", "12:00", "14:00", "16:00"];

const doc = {
  content: [
    {
      section: [
        { text: "استعمال القاعة الكبرى", fontSize: 28, bold: true, margin: [0, 0, 0, 16] },
        "يكتب كل قسم اسمه في الجدول المصاحب قبل يوم الجمعة.",
        {
          margin: [0, 16],
          ol: [
            "الحجز لمدة ساعتين على الأكثر.",
            "تُرتّب الكراسي بعد كل نشاط.",
            "يبقى مفتاح القاعة عند الحارس."
          ]
        },
        "يُعلّق الجدول أمام القاعة من 2027/01/18 إلى 2027/01/23."
      ]
    },
    {
      pageOrientation: "landscape",
      pageMargins: [30, 40],
      section: [
        { text: "جدول الأسبوع", fontSize: 24, bold: true, margin: [0, 0, 0, 12] },
        {
          table: {
            rtl: true,
            widths: ["auto", ...days.map(() => "*")],
            heights: row => row ? 66 : 24,
            body: [["", ...days], ...hours.map(hour => [hour, ...days.map(() => "")])]
          }
        }
      ]
    }
  ],
  defaultStyle: { fontSize: 15 }
};
