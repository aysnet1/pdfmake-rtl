const doc = {
  content: [
    {
      canvas: [
        {
          type: "rect", x: 0, y: 0, w: 110, h: 60, r: 6,
          linearGradient: ["#1d4a8c", "#a0184a"]
        },
        {
          type: "ellipse", x: 165, y: 30, r1: 40, r2: 25,
          color: "#dbe3e9"
        },
        {
          type: "polyline",
          points: [{ x: 220, y: 60 }, { x: 250, y: 5 }, { x: 280, y: 60 }],
          closePath: true,
          lineColor: "#171a1f"
        },
        {
          type: "line", x1: 0, y1: 75, x2: 280, y2: 75,
          lineWidth: 2,
          dash: { length: 6 }
        }
      ]
    }
  ]
};
