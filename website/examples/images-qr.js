const doc = {
  content: [
    { text: "معرض الكتاب المدرسي", fontSize: 36, bold: true, alignment: "center", margin: [0, 30, 0, 6] },
    { text: "من 2027/04/10 إلى 2027/04/18", fontSize: 20, alignment: "center" },
    {
      qr: "https://github.com/aysnet1/pdfmake-rtl",
      fit: 260,
      foreground: "#1d3a8c",
      alignment: "center",
      margin: [0, 50, 0, 16]
    },
    { text: "امسح الرمز لتسجيل قسمك", fontSize: 20, bold: true, alignment: "center" },
    { text: "الدخول مجاني لكل التلاميذ", alignment: "center", margin: [0, 4, 0, 50] },
    {
      columnGap: 20,
      columns: [
        { width: "auto", qr: "tel:+21671234567", fit: 70, eccLevel: "M" },
        {
          width: "*",
          stack: [
            { text: "للاتصال", bold: true },
            "الهاتف 71 234 567 (من 9:00 إلى 16:00)",
            "قصر المعارض، القاعة 3، تونس"
          ]
        }
      ]
    }
  ],
  defaultStyle: { fontSize: 16 }
};
