const box = (name, text) => ({
  stack: [{ text: name, fontSize: 17, bold: true, color: "#0a6760" }, text]
});

const doc = {
  content: [
    {
      columns: [
        { width: "auto", text: "2027", fontSize: 34, color: "#0a6760" },
        { width: "*", text: "نادي الواحة الرياضي", fontSize: 30, bold: true }
      ]
    },
    { text: "للأطفال من 6 إلى 14 سنة", margin: [0, 0, 0, 30] },
    {
      columnGap: 24,
      columns: [
        box("السباحة", "الثلاثاء والجمعة، من 17:00 إلى 18:30. المسبح مغطّى ومدفّأ."),
        box("كرة السلة", "الاثنين والخميس، من 17:30 إلى 19:00، في القاعة الكبرى."),
        box("ألعاب القوى", "الأربعاء والسبت، من 14:00 إلى 16:00، في الملعب.")
      ]
    },
    { text: "التسجيل", fontSize: 22, bold: true, margin: [0, 40, 0, 10] },
    {
      columnGap: 24,
      columns: [
        {
          width: 150,
          stack: [
            { text: "المعلوم", bold: true },
            "90 دينارا للثلاثي",
            "240 دينارا للسنة"
          ]
        },
        {
          width: "*",
          ul: [
            "استمارة التسجيل ممضاة من الولي",
            "شهادة طبية لم يمض عليها 3 أشهر",
            "صورتان شمسيتان",
            "نسخة من بطاقة التأمين"
          ]
        }
      ]
    },
    { text: "نهج الرياضة عدد 5، قابس. الهاتف 75 300 400", alignment: "center", margin: [0, 60, 0, 0] }
  ],
  defaultStyle: { fontSize: 14 }
};
