const doc = {
  pageSize: { width: 320, height: 150 },
  watermark: {
    text: "نسخة للمراجعة",
    color: "#a0184a",
    opacity: 0.15,
    bold: true
  },
  background: () => ({
    canvas: [{ type: "rect", x: 8, y: 8, w: 304, h: 134, lineColor: "#c6d0d8" }]
  }),
  content: ["العقد رقم 2027-014", "بين مدرسة النور والمزوّد"]
};
