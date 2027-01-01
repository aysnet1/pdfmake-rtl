const link = { color: "#2a55c9", decoration: "underline" };

const doc = {
  content: [
    { text: "دليل المشارك", fontSize: 30, bold: true },
    { text: "ورشة إنشاء ملفات PDF بالعربية", color: "#596070", margin: [0, 0, 0, 24] },

    { text: "قبل الورشة", style: "heading" },
    "نزّل المكتبة وجرّب أول مثال في حاسوبك.",
    { text: "موقع المكتبة على GitHub", link: "https://github.com/aysnet1/pdfmake-rtl", ...link },

    { text: "يوم الورشة", style: "heading" },
    "نبدأ على الساعة 9:00 في القاعة B2. أحضر معك شاحن الحاسوب.",
    {
      text: ["البرنامج في الصفحة ", { pageReference: "annex" }],
      margin: [0, 6]
    },
    { text: "إلى الملحق", linkToDestination: "annex", ...link },

    { text: "بعد الورشة", style: "heading" },
    { text: ["أرسل أسئلتك إلى ", { text: "contact@example.com", link: "mailto:contact@example.com", ...link }] },

    { text: "الملحق: البرنامج", id: "annex", fontSize: 24, bold: true, pageBreak: "before", margin: [0, 0, 0, 16] },
    {
      layout: "lightHorizontalLines",
      table: {
        widths: [90, "*"],
        heights: 28,
        body: [
          ["الساعة", "الحصة"],
          ["9:00", "أول ملف بالعربية"],
          ["10:30", "الجداول والقوائم"],
          ["12:00", "استراحة الغداء"],
          ["13:30", "الصور ورموز QR"],
          ["15:00", "مشروع صغير"]
        ]
      }
    }
  ],
  styles: { heading: { fontSize: 20, bold: true, margin: [0, 24, 0, 6] } },
  defaultStyle: { fontSize: 15 }
};
