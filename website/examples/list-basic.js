const title = text => ({ text, fontSize: 19, bold: true, margin: [0, 24, 0, 8] });

const doc = {
  content: [
    { text: "رحلة إلى الغابة", fontSize: 30, bold: true },
    "يوم السبت 2027/03/20، من 8:00 إلى 16:00",

    title("نأخذ معنا"),
    {
      ul: [
        "قارورة ماء",
        "فطور الصباح والغداء",
        "قبّعة وحذاء رياضي",
        { text: "معطف خفيف (إذا نزل المطر)", listType: "square" }
      ]
    },

    title("برنامج اليوم"),
    {
      ol: [
        "نلتقي أمام المدرسة على الساعة 7:45.",
        "نركب الحافلة ونصل على الساعة 9:30.",
        "نتعرّف على 5 أنواع من الأشجار.",
        "نتغدّى معا تحت الأشجار.",
        "ننظّف المكان قبل الرجوع."
      ]
    },

    title("For the English club"),
    {
      ol: [
        "Write the names of three trees.",
        "Draw one leaf.",
        "Tell the class what you saw."
      ]
    }
  ],
  defaultStyle: { fontSize: 15 }
};
