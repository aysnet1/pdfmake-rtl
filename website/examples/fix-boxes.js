const doc = {
  content: [
    { text: "إعلان", fontSize: 40, bold: true, alignment: "center", margin: [0, 40, 0, 30] },
    {
      lineHeight: 1.3,
      stack: [
        "يُعلم نادي القراءة أصدقاءه أن اللقاء القادم سيكون يوم السبت 2027/01/23 على الساعة 15:00.",
        {
          text: "نناقش هذه المرة كتابا عن البحر، ويقرأ كل واحد صفحة أعجبته.",
          margin: [0, 16]
        },
        "الحضور مفتوح للجميع، والشاي علينا."
      ]
    },
    { text: "دار الثقافة، القاعة 2", fontSize: 24, bold: true, alignment: "center", margin: [0, 60, 0, 0] },
    { text: "Library club, room 2", fontSize: 18, alignment: "center" }
  ],
  defaultStyle: { font: "Cairo", fontSize: 20 }
};
