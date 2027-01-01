const sizes = [12, 16, 22, 30, 42];

const doc = {
  content: [
    { text: "خط القاهرة", fontSize: 64, bold: true },
    { text: "Cairo", fontSize: 40, color: "#596070", margin: [0, 0, 0, 20] },

    { text: "أ ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي", fontSize: 18 },
    { text: "پ چ ژ گ ٹ ڈ ڑ ے", fontSize: 18 },
    { text: "ABCDEFGHIJKLM abcdefghijklm 0123456789", fontSize: 18, margin: [0, 0, 0, 20] },

    { text: "خط عادي 0123456789", fontSize: 20 },
    { text: "خط غامق 0123456789", fontSize: 20, bold: true, margin: [0, 0, 0, 20] },

    ...sizes.map(fontSize => ({ text: `العلم نور (${fontSize})`, fontSize })),

    { text: "Latin text in the same font", fontSize: 20, margin: [0, 20, 0, 0] }
  ]
};
