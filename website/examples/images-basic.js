const model = (image, name, size) => ({
  alignment: "right",
  stack: [
    image,
    { text: name, bold: true, margin: [0, 8, 0, 0] },
    { text: size, color: "#596070" }
  ]
});

const doc = {
  content: [
    { text: "دليل الزليج", fontSize: 32, bold: true },
    { text: "نقوش تقليدية مصنوعة باليد، 2027", color: "#596070", margin: [0, 0, 0, 20] },
    { image: "tiles.png", width: 300, alignment: "center" },
    { text: "النقش الأندلسي", fontSize: 20, bold: true, margin: [0, 20, 0, 4] },
    "يصلح للجدران والأرضيات، ويقاوم الماء والحرارة. تُصنع كل قطعة وتُلوّن باليد، لذلك تختلف الألوان قليلا من قطعة إلى أخرى.",
    {
      margin: [0, 28, 0, 0],
      columnGap: 20,
      columns: [
        model({ image: "tiles.png", fit: [150, 150] }, "لوحة", "60 × 60 سم"),
        model({ image: "tiles.png", width: 150, height: 75 }, "مستطيل", "30 × 15 سم"),
        model({ image: "tiles.png", cover: { width: 150, height: 75 } }, "شريط", "30 × 15 سم")
      ]
    }
  ],
  defaultStyle: { fontSize: 15 }
};
