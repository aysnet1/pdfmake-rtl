const shape = (name, rule, ...canvas) => ({
  margin: [0, 0, 0, 26],
  columnGap: 30,
  columns: [
    { width: 200, canvas },
    { width: "*", stack: [{ text: name, fontSize: 19, bold: true }, rule] }
  ]
});

const doc = {
  content: [
    { text: "الأشكال الهندسية", fontSize: 30, bold: true, margin: [0, 0, 0, 24] },
    shape("المستطيل", "له 4 زوايا قائمة، وكل ضلعين متقابلين متساويان.", {
      type: "rect", x: 0, y: 0, w: 200, h: 100, r: 6,
      linearGradient: ["#2a55c9", "#b3174f"]
    }),
    shape("الدائرة", "كل نقطة منها على المسافة نفسها من المركز.", {
      type: "ellipse", x: 100, y: 55, r1: 55, r2: 55,
      color: "#e3e8f5", lineColor: "#2a55c9"
    }),
    shape("المثلث", "مجموع زواياه 180 درجة.", {
      type: "polyline",
      points: [{ x: 20, y: 110 }, { x: 110, y: 5 }, { x: 180, y: 110 }],
      closePath: true, lineWidth: 2, lineColor: "#0a6760"
    }),
    shape("القطعة والخط المتقطّع", "للقطعة بداية ونهاية، ونستعمل الخط المتقطّع لمحور التناظر.",
      { type: "line", x1: 0, y1: 20, x2: 200, y2: 20, lineWidth: 2 },
      { type: "line", x1: 0, y1: 50, x2: 200, y2: 50, lineWidth: 2, dash: { length: 8 } }
    ),
    shape("المنحنى", "يُرسم بمسار مثل مسارات SVG.", {
      type: "path", d: "M0 60C50 0 90 0 110 50S170 100 200 30",
      lineWidth: 3, lineColor: "#b3174f"
    })
  ],
  defaultStyle: { fontSize: 15 }
};
