const doc = {
  content: [
    { text: "تقرير الثلاثي الأول", style: "title" },
    { text: "تحسّنت نتائج القسم في المواد الثلاث، وارتفع المعدل من 12,5 إلى 13,75.", style: "intro" },

    { text: "القراءة", style: "heading" },
    "يقرأ 24 تلميذا من 28 نصا قصيرا دون أخطاء. يحتاج 4 تلاميذ إلى حصة دعم كل أسبوع.",

    { text: "الرياضيات", style: "heading" },
    "يتقن القسم الجمع والطرح. مازالت القسمة صعبة على بعض التلاميذ، وسنعود إليها في الأسبوع الثاني من الثلاثي القادم.",
    { text: "فرض القسمة يوم 2027/01/20.", style: "warning" },

    { text: "الإيقاظ العلمي", style: "heading" },
    "أنجز التلاميذ 3 تجارب حول الماء، وكتبوا ملاحظاتهم في دفتر التجارب.",

    { text: "الحضور", style: "heading" },
    "نسبة الحضور 97%. لا توجد غيابات طويلة.",
    { text: "انظر الجدول المفصّل في الملحق.", style: ["warning", "note"] }
  ],
  styles: {
    title: { fontSize: 30, bold: true, color: "#2a55c9" },
    intro: { fontSize: 17, lineHeight: 1.2, margin: [0, 8, 0, 8] },
    heading: { fontSize: 19, bold: true, margin: [0, 20, 0, 4] },
    warning: { extends: "intro", bold: true, color: "#b3174f" },
    note: { color: "#596070", fontSize: 13 }
  },
  defaultStyle: { fontSize: 14 }
};
