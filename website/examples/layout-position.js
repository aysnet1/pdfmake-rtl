const doc = {
  content: [
    { text: "وصل استلام", fontSize: 30, bold: true },
    { text: "رقم 2027-014", absolutePosition: { x: 40, y: 50 }, alignment: "left", fontSize: 18 },
    { text: "2027/01/15", color: "#596070", margin: [0, 0, 0, 60] },
    {
      lineHeight: 1.4,
      stack: [
        "استلمت من السيد أحمد الطرابلسي مبلغ 350 دينارا،",
        "وهو معلوم كراء القاعة يوم السبت 2027/01/23،",
        "من الساعة 14:00 إلى الساعة 19:00."
      ]
    },
    { text: "يُحتفظ بهذا الوصل إلى يوم المناسبة.", margin: [0, 30] },
    {
      text: "خالص",
      relativePosition: { x: -40, y: 20 },
      fontSize: 46,
      bold: true,
      color: "#0a6760",
      opacity: 0.5
    },
    {
      text: "إمضاء المحاسب",
      absolutePosition: { x: 40, y: 560 },
      alignment: "left",
      bold: true
    },
    {
      text: "نهج الزيتونة عدد 12، تونس. الهاتف 71 234 567",
      absolutePosition: { x: 40, y: 750 },
      alignment: "center",
      color: "#596070"
    }
  ],
  defaultStyle: { fontSize: 17 }
};
